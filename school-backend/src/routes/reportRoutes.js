// src/routes/reportRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  attendanceReport,
  gradeReport,
  feeReport,
} = require("../controllers/reportController");

const router = express.Router();

router.use(auth);

router.get("/attendance", authorize("ADMIN", "TEACHER"), attendanceReport);
router.get("/grades", authorize("ADMIN", "TEACHER"), gradeReport);
router.get("/fees", authorize("ADMIN"), feeReport);

module.exports = router;
