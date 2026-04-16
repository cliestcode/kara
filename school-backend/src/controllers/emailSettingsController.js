// src/controllers/emailSettingsController.js
const {
  verifyConnection: verifySmtp,
  resetTransporter,
  sendEmail,
  brandedHtml,
} = require("../lib/email");
const {
  verifyConnection: verifyTwilio,
  resetClient,
  sendSMS,
} = require("../lib/twilio");
const { isEnabled: gatewayEnabled } = require("../lib/smsGateway");

exports.getStatus = async (req, res) => {
  try {
    const emailConfigured = !!(
      process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_USER !== "your_email@gmail.com"
    );

    const smsConfigured = !!(
      process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      !process.env.TWILIO_ACCOUNT_SID.startsWith("your_")
    );

    const smsGatewayConfigured = gatewayEnabled();

    res.json({ emailConfigured, smsConfigured, smsGatewayConfigured });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.testEmailConnection = async (req, res) => {
  try {
    resetTransporter();
    const result = await verifySmtp();
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.testSmsConnection = async (req, res) => {
  try {
    resetClient();
    const result = await verifyTwilio();
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.sendTestEmail = async (req, res) => {
  try {
    const { to } = req.body;
    if (!to)
      return res.status(400).json({ error: "Recipient email is required" });

    const body = `
      <p style="color:#333;line-height:1.6;">This is a test email from <strong>Kara SMS</strong>.</p>
      <p style="color:#333;line-height:1.6;">If you received this, your email configuration is working correctly!</p>
      <p style="color:#16a34a;font-weight:600;">&#10003; Configuration verified successfully</p>`;

    const result = await sendEmail({
      to,
      subject: "Kara SMS – Test Email",
      html: brandedHtml("Test Email", body),
    });

    res.json(result);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: error.message || "Failed to send test email" });
  }
};

exports.sendTestSms = async (req, res) => {
  try {
    const { to } = req.body;
    if (!to) return res.status(400).json({ error: "Phone number is required" });

    const result = await sendSMS(
      to,
      "[Kara SMS] This is a test message. If you received this, SMS notifications are working!",
    );

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message || "Failed to send test SMS" });
  }
};
