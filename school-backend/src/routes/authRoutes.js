// src/routes/authRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { logoUpload } = require("../lib/upload");
const {
  register,
  login,
  studentLogin,
  parentLogin,
  changePassword,
  me,
} = require("../controllers/authController");
const {
  registerValidation,
  loginValidation,
  studentLoginValidation,
  parentLoginValidation,
  changePasswordValidation,
} = require("../validators/authValidator");

const router = express.Router();

router.post("/register", logoUpload, registerValidation, register);
router.post("/login", loginValidation, login);
router.post("/student-login", studentLoginValidation, studentLogin);
router.post("/parent-login", parentLoginValidation, parentLogin);
router.get("/me", auth, me);
router.put("/change-password", auth, changePasswordValidation, changePassword);

module.exports = router;
