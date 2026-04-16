// src/routes/attendanceRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getAttendance,
  markAttendance,
  bulkMarkAttendance,
  deleteAttendance,
} = require("../controllers/attendanceController");
const {
  markAttendanceValidation,
  bulkAttendanceValidation,
} = require("../validators/attendanceValidator");

const router = express.Router();

router.use(auth);

router.get("/", getAttendance);
router.post(
  "/",
  authorize("ADMIN", "TEACHER"),
  markAttendanceValidation,
  markAttendance,
);
router.post(
  "/bulk",
  authorize("ADMIN", "TEACHER"),
  bulkAttendanceValidation,
  bulkMarkAttendance,
);
router.delete("/:id", authorize("ADMIN"), deleteAttendance);

module.exports = router;
