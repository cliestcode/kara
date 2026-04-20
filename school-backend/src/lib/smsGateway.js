// src/lib/smsGateway.js
// Android SMS Gateway – pushes SMS to an Android phone running the gateway app
const prisma = require("./prisma");

// Format phone to local Zambian format
function formatPhone(phone) {
  if (!phone) return phone;
  let cleaned = phone.replace(/[\s\-()]/g, "");
  if (cleaned.startsWith("+260")) return cleaned;
  if (cleaned.startsWith("260") && cleaned.length >= 12) return `+${cleaned}`;
  if (cleaned.startsWith("0") && cleaned.length >= 10)
    return `+260${cleaned.slice(1)}`;
  if (cleaned.length === 9) return `+260${cleaned}`;
  return cleaned;
}

// Check if gateway is configured
function isEnabled() {
  return !!(
    process.env.SMS_GATEWAY_URL &&
    process.env.SMS_GATEWAY_URL !== "http://phone-ip:8080" &&
    process.env.SMS_GATEWAY_USER &&
    process.env.SMS_GATEWAY_PASS
  );
}

// Build Basic Auth header
function getAuthHeader() {
  const user = process.env.SMS_GATEWAY_USER || "";
  const pass = process.env.SMS_GATEWAY_PASS || "";
  return "Basic " + Buffer.from(`${user}:${pass}`).toString("base64");
}

// Send SMS via the Android gateway app (Basic Auth, POST /message)
async function sendViaGateway(phone, message) {
  const url = process.env.SMS_GATEWAY_URL;
  const formattedPhone = formatPhone(phone);

  const res = await fetch(`${url}/message`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: getAuthHeader(),
    },
    body: JSON.stringify({
      phoneNumbers: [formattedPhone],
      textMessage: { text: message },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gateway send failed: ${res.status} ${text}`);
  }

  return res.json();
}

// Queue SMS in DB and send to gateway
async function queueSMS(phone, message) {
  const formattedPhone = formatPhone(phone);
  const sms = await prisma.smsQueue.create({
    data: {
      phone: formattedPhone,
      message,
      status: "PENDING",
    },
  });

  // Try to send immediately
  try {
    const result = await sendViaGateway(formattedPhone, message);
    await prisma.smsQueue.update({
      where: { id: sms.id },
      data: {
        status: "SENT",
        attempts: 1,
        sentAt: new Date(),
      },
    });
    return { id: sms.id, status: "SENT", gatewayResponse: result };
  } catch (err) {
    await prisma.smsQueue.update({
      where: { id: sms.id },
      data: {
        status: "FAILED",
        attempts: 1,
        error: err.message,
      },
    });
    return { id: sms.id, status: "FAILED", error: err.message };
  }
}

// Get queue statistics
async function getStats() {
  const [pending, sent, delivered, failed, total] = await Promise.all([
    prisma.smsQueue.count({ where: { status: "PENDING" } }),
    prisma.smsQueue.count({ where: { status: "SENT" } }),
    prisma.smsQueue.count({ where: { status: "DELIVERED" } }),
    prisma.smsQueue.count({ where: { status: "FAILED" } }),
    prisma.smsQueue.count(),
  ]);
  return { pending, sent, delivered, failed, total };
}

// Test connection to the Android gateway
async function verifyConnection() {
  if (!isEnabled()) return { ok: false, error: "SMS Gateway not configured" };
  try {
    const url = process.env.SMS_GATEWAY_URL;
    const res = await fetch(`${url}/health`, {
      headers: { Authorization: getAuthHeader() },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { ok: true, message: "Connected to Android SMS Gateway" };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

module.exports = {
  queueSMS,
  sendViaGateway,
  getStats,
  isEnabled,
  formatPhone,
  verifyConnection,
};
