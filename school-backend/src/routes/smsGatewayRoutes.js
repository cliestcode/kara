// src/routes/smsGatewayRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getGatewayStats,
  sendTestGateway,
  testConnection,
} = require("../controllers/smsGatewayController");

const router = express.Router();

// ── Admin endpoints (authenticated via JWT) ──
router.get("/stats", auth, authorize("ADMIN"), getGatewayStats);
router.post("/test", auth, authorize("ADMIN"), sendTestGateway);
router.post("/test-connection", auth, authorize("ADMIN"), testConnection);

module.exports = router;
