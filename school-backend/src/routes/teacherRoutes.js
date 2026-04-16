// src/routes/teacherRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getAllTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher,
} = require("../controllers/teacherController");
const {
  createTeacherValidation,
  updateTeacherValidation,
  getTeacherValidation,
} = require("../validators/teacherValidator");
const { avatarUpload } = require("../lib/upload");

const router = express.Router();

router.use(auth);

router.post(
  "/",
  authorize("ADMIN"),
  avatarUpload,
  createTeacherValidation,
  createTeacher,
);
router.put(
  "/:id",
  authorize("ADMIN"),
  avatarUpload,
  updateTeacherValidation,
  updateTeacher,
);
router.delete("/:id", authorize("ADMIN"), deleteTeacher);
router.get("/", getAllTeachers);
router.get("/:id", getTeacherValidation, getTeacherById);

module.exports = router;
