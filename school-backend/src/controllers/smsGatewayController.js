// src/controllers/smsGatewayController.js
const {
  getStats,
  queueSMS,
  isEnabled,
  verifyConnection,
} = require("../lib/smsGateway");

// GET /api/sms-gateway/stats – Admin dashboard stats
exports.getGatewayStats = async (req, res) => {
  try {
    const stats = await getStats();
    stats.enabled = isEnabled();
    res.json(stats);
  } catch (error) {
    console.error("SMS Gateway getStats:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// POST /api/sms-gateway/test – Admin sends a test SMS via gateway
exports.sendTestGateway = async (req, res) => {
  try {
    const { to } = req.body;
    if (!to) return res.status(400).json({ error: "Phone number is required" });

    const result = await queueSMS(
      to,
      "[Kara SMS] This is a test message from the SMS Gateway. If you received this, the gateway is working!",
    );
    res.json(result);
  } catch (error) {
    console.error("SMS Gateway test:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// POST /api/sms-gateway/test-connection – Verify gateway is reachable
exports.testConnection = async (req, res) => {
  try {
    const result = await verifyConnection();
    res.json(result);
  } catch (error) {
    console.error("SMS Gateway testConnection:", error);
    res.status(500).json({ error: "Server error" });
  }
};
