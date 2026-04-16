// src/routes/emailSettingsRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getStatus,
  testEmailConnection,
  testSmsConnection,
  sendTestEmail,
  sendTestSms,
} = require("../controllers/emailSettingsController");

const router = express.Router();

router.use(auth);
router.use(authorize("ADMIN"));

router.get("/status", getStatus);
router.post("/test-email-connection", testEmailConnection);
router.post("/test-sms-connection", testSmsConnection);
router.post("/send-test-email", sendTestEmail);
router.post("/send-test-sms", sendTestSms);

module.exports = router;
