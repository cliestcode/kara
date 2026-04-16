// src/validators/authValidator.js
const { body } = require("express-validator");

exports.registerValidation = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("fullName").isString().notEmpty().withMessage("Full name is required"),
  body("phone").optional().isString(),
  body("secretKey").notEmpty().withMessage("Secret key is required"),
  body("schoolName")
    .isString()
    .notEmpty()
    .withMessage("School name is required"),
  body("schoolAddress").optional().isString(),
  body("schoolPhone").optional().isString(),
  body("schoolEmail").optional().isString(),
  body("schoolWebsite").optional().isString(),
  body("schoolMotto").optional().isString(),
];

exports.loginValidation = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  body("secretKey").optional().isString(),
  body("employeeId").optional().isString(),
];

exports.changePasswordValidation = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters"),
];

exports.studentLoginValidation = [
  body("fullName").isString().notEmpty().withMessage("Full name is required"),
  body("enrollmentNo")
    .isString()
    .notEmpty()
    .withMessage("Student ID is required"),
];

exports.parentLoginValidation = [
  body("fullName").isString().notEmpty().withMessage("Full name is required"),
  body("enrollmentNo")
    .isString()
    .notEmpty()
    .withMessage("Child's Student ID is required"),
];
