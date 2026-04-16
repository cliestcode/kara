// src/controllers/messageController.js
const prisma = require("../lib/prisma");
const { validationResult } = require("express-validator");
const { sendSMS, sendWhatsApp } = require("../lib/twilio");
const { sendEmail } = require("../lib/email");

exports.getMessages = async (req, res) => {
  try {
    const { senderId, receiverId, type, status } = req.query;
    const where = {};
    if (senderId) where.senderId = senderId;
    if (receiverId) where.receiverId = receiverId;
    if (type) where.type = type;
    if (status) where.status = status;

    const messages = await prisma.message.findMany({
      where,
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getMessageById = async (req, res) => {
  try {
    const message = await prisma.message.findUnique({
      where: { id: req.params.id },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
    });
    if (!message) return res.status(404).json({ error: "Message not found" });
    res.json(message);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.sendMessage = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { receiverId, subject, body, type } = req.body;

    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
      include: { profile: true },
    });
    if (!receiver) return res.status(404).json({ error: "Receiver not found" });

    const message = await prisma.message.create({
      data: {
        senderId: req.user.id,
        receiverId,
        subject,
        body,
        type,
        status: "PENDING",
      },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
    });

    let deliveryResult = { status: "SENT" };
    let externalId = null;

    try {
      if (type === "SMS" && receiver.profile?.phone) {
        const result = await sendSMS(receiver.profile.phone, body);
        externalId = result.sid;
        deliveryResult.status =
          result.status === "NOT_CONFIGURED" ? "SENT" : "DELIVERED";
      } else if (type === "WHATSAPP" && receiver.profile?.phone) {
        const result = await sendWhatsApp(receiver.profile.phone, body);
        externalId = result.sid;
        deliveryResult.status =
          result.status === "NOT_CONFIGURED" ? "SENT" : "DELIVERED";
      } else if (type === "EMAIL") {
        const result = await sendEmail({
          to: receiver.email,
          subject,
          html: body,
        });
        externalId = result.messageId;
        deliveryResult.status =
          result.status === "NOT_CONFIGURED" ? "SENT" : "DELIVERED";
      }
    } catch (deliveryError) {
      console.error("Delivery failed:", deliveryError.message);
      deliveryResult.status = "FAILED";
    }

    const updated = await prisma.message.update({
      where: { id: message.id },
      data: { status: deliveryResult.status, externalId },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
    });

    res.status(201).json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    await prisma.message.delete({ where: { id: req.params.id } });
    res.json({ message: "Message deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.resendMessage = async (req, res) => {
  try {
    const message = await prisma.message.findUnique({
      where: { id: req.params.id },
      include: {
        receiver: { include: { profile: true } },
      },
    });
    if (!message) return res.status(404).json({ error: "Message not found" });

    let deliveryResult = { status: "SENT" };
    let externalId = null;

    try {
      if (message.type === "SMS" && message.receiver?.profile?.phone) {
        const result = await sendSMS(
          message.receiver.profile.phone,
          message.body,
        );
        externalId = result.sid;
        deliveryResult.status =
          result.status === "NOT_CONFIGURED" ? "SENT" : "DELIVERED";
      } else if (
        message.type === "WHATSAPP" &&
        message.receiver?.profile?.phone
      ) {
        const result = await sendWhatsApp(
          message.receiver.profile.phone,
          message.body,
        );
        externalId = result.sid;
        deliveryResult.status =
          result.status === "NOT_CONFIGURED" ? "SENT" : "DELIVERED";
      } else if (message.type === "EMAIL") {
        const result = await sendEmail({
          to: message.receiver.email,
          subject: message.subject,
          html: message.body,
        });
        externalId = result.messageId;
        deliveryResult.status =
          result.status === "NOT_CONFIGURED" ? "SENT" : "DELIVERED";
      }
    } catch (deliveryError) {
      console.error("Resend delivery failed:", deliveryError.message);
      deliveryResult.status = "FAILED";
    }

    const updated = await prisma.message.update({
      where: { id: message.id },
      data: { status: deliveryResult.status, externalId },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get messages for the currently authenticated user (inbox)
exports.getMyMessages = async (req, res) => {
  try {
    const messages = await prisma.message.findMany({
      where: { receiverId: req.user.id },
      include: {
        sender: { include: { profile: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
