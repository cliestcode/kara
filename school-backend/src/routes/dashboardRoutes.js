// src/routes/dashboardRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getAdminDashboard,
  getTeacherDashboard,
  getStudentDashboard,
  getParentDashboard,
} = require("../controllers/dashboardController");

const router = express.Router();

router.use(auth);

router.get("/admin", authorize("ADMIN"), getAdminDashboard);
router.get("/teacher", authorize("TEACHER"), getTeacherDashboard);
router.get("/student", authorize("STUDENT"), getStudentDashboard);
router.get("/parent", authorize("PARENT"), getParentDashboard);

module.exports = router;
