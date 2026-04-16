// src/lib/email.js
const nodemailer = require("nodemailer");

let transporter = null;

function getTransporter() {
  if (!transporter) {
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !user || user === "your_email@gmail.com") {
      return null;
    }

    transporter = nodemailer.createTransport({
      host,
      port: parseInt(port) || 587,
      secure: parseInt(port) === 465,
      auth: { user, pass },
    });
  }
  return transporter;
}

// Reset cached transporter (useful when settings change)
function resetTransporter() {
  transporter = null;
}

// Verify SMTP connection
async function verifyConnection() {
  const t = getTransporter();
  if (!t) return { ok: false, error: "SMTP not configured" };
  try {
    await t.verify();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

// Branded wrapper template
function brandedHtml(title, bodyContent) {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f7;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f7;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <!-- Header -->
        <tr>
          <td style="background:#0E0648;padding:24px 32px;text-align:center;">
            <h1 style="margin:0;color:#E89500;font-size:24px;font-weight:700;letter-spacing:0.5px;">KARA SMS</h1>
            <p style="margin:4px 0 0;color:rgba(255,255,255,0.7);font-size:12px;">School Management System</p>
          </td>
        </tr>
        <!-- Title bar -->
        <tr>
          <td style="background:#E89500;padding:12px 32px;">
            <h2 style="margin:0;color:#0E0648;font-size:18px;font-weight:600;">${title}</h2>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:28px 32px 16px;">
            ${bodyContent}
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="padding:16px 32px 24px;border-top:1px solid #eee;">
            <p style="margin:0;color:#999;font-size:11px;text-align:center;">
              This is an automated message from Kara SMS. Please do not reply directly to this email.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

// ── Core send ──────────────────────────────────────────────
async function sendEmail({ to, subject, text, html }) {
  const t = getTransporter();
  if (!t) {
    console.warn("SMTP not configured – email not sent");
    return { messageId: null, status: "NOT_CONFIGURED" };
  }

  const info = await t.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });

  return { messageId: info.messageId, status: "SENT" };
}

// ── Fee Created ────────────────────────────────────────────
async function sendFeeCreated(parentEmail, studentName, fee) {
  const body = `
    <p style="color:#333;line-height:1.6;">Dear Parent/Guardian,</p>
    <p style="color:#333;line-height:1.6;">A new fee has been assigned to <strong>${studentName}</strong>:</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr style="background:#f8f8fb;">
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Description</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">${fee.description}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Amount</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">K${Number(fee.amount).toFixed(2)}</td>
      </tr>
      <tr style="background:#f8f8fb;">
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Due Date</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">${new Date(fee.dueDate).toLocaleDateString()}</td>
      </tr>
    </table>
    <p style="color:#333;line-height:1.6;">Please ensure payment is made before the due date.</p>
    <p style="color:#666;margin-top:24px;">Thank you,<br><strong>School Administration</strong></p>`;

  return sendEmail({
    to: parentEmail,
    subject: `New Fee Assigned – ${studentName}`,
    html: brandedHtml("New Fee Assigned", body),
  });
}

// ── Fee Payment Confirmation ──────────────────────────────
async function sendPaymentConfirmation(
  parentEmail,
  studentName,
  fee,
  amountPaid,
) {
  const balance = fee.amount - fee.paidAmount;
  const body = `
    <p style="color:#333;line-height:1.6;">Dear Parent/Guardian,</p>
    <p style="color:#333;line-height:1.6;">A payment has been recorded for <strong>${studentName}</strong>:</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr style="background:#f8f8fb;">
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Description</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">${fee.description}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Amount Paid</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;color:#16a34a;font-weight:600;">K${Number(amountPaid).toFixed(2)}</td>
      </tr>
      <tr style="background:#f8f8fb;">
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Total Paid</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">K${Number(fee.paidAmount).toFixed(2)}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Balance</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;${balance > 0 ? "color:#dc2626;" : "color:#16a34a;"}font-weight:600;">K${Number(balance).toFixed(2)}</td>
      </tr>
      <tr style="background:#f8f8fb;">
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Status</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">
          <span style="display:inline-block;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:600;${fee.status === "PAID" ? "background:#dcfce7;color:#16a34a;" : "background:#fef3c7;color:#d97706;"}">${fee.status}</span>
        </td>
      </tr>
    </table>
    <p style="color:#666;margin-top:24px;">Thank you,<br><strong>School Administration</strong></p>`;

  return sendEmail({
    to: parentEmail,
    subject: `Payment Received – ${studentName}`,
    html: brandedHtml("Payment Confirmation", body),
  });
}

// ── Announcement ──────────────────────────────────────────
async function sendAnnouncementEmail(recipientEmail, announcement) {
  const body = `
    <div style="padding:16px 20px;background:#f8f8fb;border-left:4px solid #E89500;border-radius:4px;margin:12px 0;">
      <p style="color:#333;line-height:1.7;margin:0;">${announcement.content}</p>
    </div>
    <p style="color:#999;font-size:12px;margin-top:16px;">
      Posted on ${new Date(announcement.createdAt).toLocaleDateString()}
    </p>`;

  return sendEmail({
    to: recipientEmail,
    subject: `[Announcement] ${announcement.title}`,
    html: brandedHtml(announcement.title, body),
  });
}

// ── Attendance Alert ──────────────────────────────────────
async function sendAttendanceAlert(
  parentEmail,
  studentName,
  className,
  date,
  status,
) {
  const label = status ? "Present" : "Absent";
  const color = status ? "#16a34a" : "#dc2626";
  const body = `
    <p style="color:#333;line-height:1.6;">Dear Parent/Guardian,</p>
    <p style="color:#333;line-height:1.6;">This is to inform you about the attendance status of <strong>${studentName}</strong>:</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr style="background:#f8f8fb;">
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Date</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">${new Date(date).toLocaleDateString()}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Class</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">${className}</td>
      </tr>
      <tr style="background:#f8f8fb;">
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Status</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">
          <span style="display:inline-block;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:600;color:${color};background:${status ? "#dcfce7" : "#fee2e2"};">${label}</span>
        </td>
      </tr>
    </table>
    ${!status ? '<p style="color:#dc2626;font-weight:600;">Please ensure your child attends classes regularly.</p>' : ""}
    <p style="color:#666;margin-top:24px;">Thank you,<br><strong>School Administration</strong></p>`;

  return sendEmail({
    to: parentEmail,
    subject: `Attendance ${label} – ${studentName} (${new Date(date).toLocaleDateString()})`,
    html: brandedHtml("Attendance Notification", body),
  });
}

// ── Grade Notification ────────────────────────────────────
async function sendGradeNotification(parentEmail, studentName, grade) {
  const percentage = ((grade.marks / grade.maxMarks) * 100).toFixed(1);
  const color = percentage >= 50 ? "#16a34a" : "#dc2626";
  const body = `
    <p style="color:#333;line-height:1.6;">Dear Parent/Guardian,</p>
    <p style="color:#333;line-height:1.6;">A new grade has been recorded for <strong>${studentName}</strong>:</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr style="background:#f8f8fb;">
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Subject</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">${grade.subject}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Exam</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">${grade.exam}</td>
      </tr>
      <tr style="background:#f8f8fb;">
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Score</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;">${grade.marks} / ${grade.maxMarks}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Percentage</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;color:${color};font-weight:700;font-size:16px;">${percentage}%</td>
      </tr>
      ${grade.remarks ? `<tr style="background:#f8f8fb;"><td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Remarks</td><td style="padding:10px 14px;border:1px solid #e5e7eb;">${grade.remarks}</td></tr>` : ""}
    </table>
    <p style="color:#666;margin-top:24px;">Thank you,<br><strong>School Administration</strong></p>`;

  return sendEmail({
    to: parentEmail,
    subject: `Grade Report – ${studentName} (${grade.subject})`,
    html: brandedHtml("Grade Report", body),
  });
}

// ── Welcome Email ─────────────────────────────────────────
async function sendWelcomeEmail(email, fullName, role) {
  const body = `
    <p style="color:#333;line-height:1.6;">Dear <strong>${fullName}</strong>,</p>
    <p style="color:#333;line-height:1.6;">Welcome to <strong>Kara SMS</strong>! Your account has been created successfully.</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr style="background:#f8f8fb;">
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Email</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">${email}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#0E0648;">Role</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;">
          <span style="display:inline-block;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:600;background:#E89500;color:#0E0648;">${role}</span>
        </td>
      </tr>
    </table>
    <p style="color:#333;line-height:1.6;">You can now log in and explore the platform.</p>
    <p style="color:#666;margin-top:24px;">Best regards,<br><strong>School Administration</strong></p>`;

  return sendEmail({
    to: email,
    subject: `Welcome to Kara SMS – ${fullName}`,
    html: brandedHtml("Welcome!", body),
  });
}

module.exports = {
  sendEmail,
  sendFeeCreated,
  sendPaymentConfirmation,
  sendAnnouncementEmail,
  sendAttendanceAlert,
  sendGradeNotification,
  sendWelcomeEmail,
  verifyConnection,
  resetTransporter,
  brandedHtml,
};
