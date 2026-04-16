// src/lib/twilio.js
const { queueSMS, isEnabled: gatewayEnabled } = require("./smsGateway");

// ── Phone formatting ───────────────────────────────────────
function toE164(phone) {
  if (!phone) return phone;
  let cleaned = phone.replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("0") && cleaned.length >= 10) {
    return `+260${cleaned.slice(1)}`;
  }
  if (cleaned.length === 9) {
    return `+260${cleaned}`;
  }
  if (cleaned.length >= 11) {
    return `+${cleaned}`;
  }
  return cleaned;
}

// ── Core send ──────────────────────────────────────────────
async function sendSMS(to, body) {
  if (!gatewayEnabled()) {
    console.warn("SMS Gateway not configured – SMS not sent");
    return { sid: null, status: "NOT_CONFIGURED" };
  }
  try {
    const result = await queueSMS(to, body);
    return { sid: result.id, status: result.status };
  } catch (err) {
    console.error("SMS Gateway send failed:", err.message);
    return { sid: null, status: "FAILED", error: err.message };
  }
}

// ── SMS Templates ──────────────────────────────────────────
async function smsFeeCreated(phone, studentName, fee) {
  const text = `[Kara SMS] New fee assigned for ${studentName}: ${fee.description} - K${Number(fee.amount).toFixed(2)}, due ${new Date(fee.dueDate).toLocaleDateString()}. Please pay before the due date.`;
  return sendSMS(phone, text);
}

async function smsPaymentConfirmation(phone, studentName, fee, amountPaid) {
  const balance = fee.amount - fee.paidAmount;
  const text = `[Kara SMS] Payment of K${Number(amountPaid).toFixed(2)} received for ${studentName} (${fee.description}). Balance: K${Number(balance).toFixed(2)}. Status: ${fee.status}.`;
  return sendSMS(phone, text);
}

async function smsAttendanceAlert(phone, studentName, className, date) {
  const text = `[Kara SMS] ${studentName} was marked ABSENT from ${className} on ${new Date(date).toLocaleDateString()}. Please ensure regular attendance.`;
  return sendSMS(phone, text);
}

async function smsGradeNotification(phone, studentName, grade) {
  const pct = ((grade.marks / grade.maxMarks) * 100).toFixed(1);
  const text = `[Kara SMS] Grade recorded for ${studentName}: ${grade.subject} (${grade.exam}) - ${grade.marks}/${grade.maxMarks} (${pct}%).`;
  return sendSMS(phone, text);
}

async function smsAnnouncement(phone, announcement) {
  const text = `[Kara SMS] ${announcement.title}: ${announcement.content.substring(0, 120)}${announcement.content.length > 120 ? "..." : ""}`;
  return sendSMS(phone, text);
}

async function smsWelcome(phone, fullName, role) {
  const text = `[Kara SMS] Welcome ${fullName}! Your ${role} account has been created. Log in to start using the platform.`;
  return sendSMS(phone, text);
}

// WhatsApp uses the same gateway as SMS (routed by the gateway provider)
async function sendWhatsApp(to, body) {
  return sendSMS(to, body);
}

module.exports = {
  sendSMS,
  sendWhatsApp,
  smsFeeCreated,
  smsPaymentConfirmation,
  smsAttendanceAlert,
  smsGradeNotification,
  smsAnnouncement,
  smsWelcome,
};
