// src/controllers/feeController.js
const prisma = require("../lib/prisma");
const { validationResult } = require("express-validator");
const { sendFeeCreated, sendPaymentConfirmation } = require("../lib/email");
const { smsFeeCreated, smsPaymentConfirmation } = require("../lib/twilio");

exports.getFees = async (req, res) => {
  try {
    const { page, limit, skip } = req.pagination;
    const { studentId, status, termId } = req.query;

    const where = {};
    if (studentId) where.studentId = studentId;
    if (status) where.status = status;
    if (termId) where.termId = termId;

    // Parents can only see their children's fees
    if (req.user.role === "PARENT") {
      const children = await prisma.student.findMany({
        where: { parentId: req.user.id },
        select: { id: true },
      });
      where.studentId = { in: children.map((c) => c.id) };
    }

    // Students can only see their own fees
    if (req.user.role === "STUDENT") {
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id },
      });
      if (!student) return res.paginate([], 0);
      where.studentId = student.id;
    }

    const [fees, total] = await Promise.all([
      prisma.fee.findMany({
        where,
        skip,
        take: limit,
        orderBy: { dueDate: "desc" },
        include: {
          student: { include: { user: { include: { profile: true } } } },
          term: true,
        },
      }),
      prisma.fee.count({ where }),
    ]);

    res.paginate(fees, total);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getFeeById = async (req, res) => {
  try {
    const fee = await prisma.fee.findUnique({
      where: { id: req.params.id },
      include: {
        student: { include: { user: { include: { profile: true } } } },
        term: { include: { academicYear: true } },
      },
    });
    if (!fee) return res.status(404).json({ error: "Fee not found" });
    res.json(fee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createFee = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { studentId, termId, description, amount, dueDate } = req.body;
    const fee = await prisma.fee.create({
      data: {
        studentId,
        termId: termId || null,
        description,
        amount,
        dueDate: new Date(dueDate),
      },
      include: {
        student: {
          include: {
            user: { include: { profile: true } },
            parent: { include: { profile: true } },
          },
        },
      },
    });

    // Notify parent about new fee
    try {
      const parent = fee.student?.parent;
      const studentName = fee.student.user.profile?.fullName || "Student";
      if (parent?.email) await sendFeeCreated(parent.email, studentName, fee);
      const parentPhone = parent?.profile?.phone;
      if (parentPhone) await smsFeeCreated(parentPhone, studentName, fee);
    } catch (notifyErr) {
      console.error("Fee notification failed:", notifyErr.message);
    }

    res.status(201).json(fee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.recordPayment = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const fee = await prisma.fee.findUnique({ where: { id: req.params.id } });
    if (!fee) return res.status(404).json({ error: "Fee not found" });

    const { amount } = req.body;
    const outstanding = fee.amount - fee.paidAmount;
    if (outstanding <= 0) {
      return res.status(400).json({ error: "This fee is already fully paid" });
    }
    // Cap at outstanding balance to prevent overpayment
    const actualPayment = Math.min(amount, outstanding);
    const newPaidAmount = fee.paidAmount + actualPayment;
    let status = newPaidAmount >= fee.amount ? "PAID" : "PARTIAL";

    const updated = await prisma.fee.update({
      where: { id: req.params.id },
      data: {
        paidAmount: newPaidAmount,
        status,
        paidAt: status === "PAID" ? new Date() : fee.paidAt,
      },
      include: {
        student: {
          include: {
            user: { include: { profile: true } },
            parent: { include: { profile: true } },
          },
        },
      },
    });

    // Notify parent about payment
    try {
      const parent = updated.student?.parent;
      const studentName = updated.student.user.profile?.fullName || "Student";
      if (parent?.email)
        await sendPaymentConfirmation(
          parent.email,
          studentName,
          updated,
          actualPayment,
        );
      const parentPhone = parent?.profile?.phone;
      if (parentPhone)
        await smsPaymentConfirmation(parentPhone, studentName, updated, actualPayment);
    } catch (notifyErr) {
      console.error("Payment notification failed:", notifyErr.message);
    }

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteFee = async (req, res) => {
  try {
    await prisma.fee.delete({ where: { id: req.params.id } });
    res.json({ message: "Fee deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getFeeSummary = async (req, res) => {
  try {
    const summary = await prisma.fee.groupBy({
      by: ["status"],
      _sum: { amount: true, paidAmount: true },
      _count: true,
    });

    const overdueFees = await prisma.fee.count({
      where: {
        status: { in: ["UNPAID", "PARTIAL"] },
        dueDate: { lt: new Date() },
      },
    });

    // Auto-update overdue fees
    await prisma.fee.updateMany({
      where: { status: "UNPAID", dueDate: { lt: new Date() } },
      data: { status: "OVERDUE" },
    });

    res.json({ summary, overdueFees });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
