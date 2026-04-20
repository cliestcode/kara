// src/index.js
require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const rateLimiter = require("./middleware/rateLimiter");
const prisma = require("./lib/prisma");

// Validate critical env vars at startup
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error("FATAL: JWT_SECRET is missing or too short (min 16 chars)");
  process.exit(1);
}
if (!process.env.ADMIN_SECRET_KEY) {
  console.error("FATAL: ADMIN_SECRET_KEY is not set");
  process.exit(1);
}

const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const studentRoutes = require("./routes/studentRoutes");
const teacherRoutes = require("./routes/teacherRoutes");
const classRoutes = require("./routes/classRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const timetableRoutes = require("./routes/timetableRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const gradeRoutes = require("./routes/gradeRoutes");
const feeRoutes = require("./routes/feeRoutes");
const announcementRoutes = require("./routes/announcementRoutes");
const messageRoutes = require("./routes/messageRoutes");
const academicYearRoutes = require("./routes/academicYearRoutes");
const reportRoutes = require("./routes/reportRoutes");
const lessonPlanRoutes = require("./routes/lessonPlanRoutes");
const conductRoutes = require("./routes/conductRoutes");
const activityRoutes = require("./routes/activityRoutes");
const emailSettingsRoutes = require("./routes/emailSettingsRoutes");
const smsGatewayRoutes = require("./routes/smsGatewayRoutes");
const idCardRoutes = require("./routes/idCardRoutes");
const searchRoutes = require("./routes/searchRoutes");
const schoolRoutes = require("./routes/schoolRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const smsRetryWorker = require("./lib/smsRetryWorker");

const app = express();

// Security & parsing
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim())
    : ["http://localhost:3000", "http://127.0.0.1:3000"],
  credentials: true,
}));
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(rateLimiter({ windowMs: 60000, max: 500 }));

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Rate limit auth endpoints more strictly
const authLimiter = rateLimiter({ windowMs: 900000, max: 50 });

// Routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/timetable", timetableRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/grades", gradeRoutes);
app.use("/api/fees", feeRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/academic-years", academicYearRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/lesson-plans", lessonPlanRoutes);
app.use("/api/conducts", conductRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/email-settings", emailSettingsRoutes);
app.use("/api/sms-gateway", smsGatewayRoutes);
app.use("/api/id-card", idCardRoutes);
app.use("/api/school", schoolRoutes);
app.use("/api/notifications", notificationRoutes);

// Basic info
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "School Management System API", version: "2.0.0" });
});

// Health check — verifies DB connectivity
app.get("/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", db: "connected", uptime: process.uptime() });
  } catch (err) {
    res.status(503).json({ status: "error", db: "disconnected", error: err.message });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  smsRetryWorker.start();
});

// Graceful shutdown
async function shutdown(signal) {
  console.log(`${signal} received — shutting down gracefully`);
  smsRetryWorker.stop();
  server.close(async () => {
    await prisma.$disconnect();
    console.log("Server and DB connections closed");
    process.exit(0);
  });
  // Force exit if graceful shutdown takes too long
  setTimeout(() => process.exit(1), 10000);
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
