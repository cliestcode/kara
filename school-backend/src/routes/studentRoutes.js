// src/routes/studentRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");
const {
  createStudentValidation,
  updateStudentValidation,
  getStudentValidation,
} = require("../validators/studentValidator");
const { avatarUpload } = require("../lib/upload");

const router = express.Router();

// All routes require authentication
router.use(auth);

// Only ADMIN can create/update/delete students
router.post(
  "/",
  authorize("ADMIN"),
  avatarUpload,
  createStudentValidation,
  createStudent,
);
router.put(
  "/:id",
  authorize("ADMIN"),
  avatarUpload,
  updateStudentValidation,
  updateStudent,
);
router.delete("/:id", authorize("ADMIN"), deleteStudent);

// GET routes: ADMIN can list all; TEACHER can list students of their class? We'll keep simple for now.
router.get("/", getAllStudents);
router.get("/:id", getStudentValidation, getStudentById);

module.exports = router;
