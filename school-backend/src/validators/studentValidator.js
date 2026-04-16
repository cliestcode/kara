// src/validators/studentValidator.js
const { body, param } = require("express-validator");

exports.createStudentValidation = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password")
    .isString()
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("fullName").isString().notEmpty().withMessage("Full name is required"),
  body("enrollmentNo")
    .isString()
    .notEmpty()
    .withMessage("Enrollment number is required"),
  body("classId").optional().isString(),
  body("dateOfBirth")
    .optional()
    .isISO8601()
    .withMessage("Invalid date of birth"),
  body("nrcNumber").optional().isString(),
  body("parentFullName")
    .isString()
    .notEmpty()
    .withMessage("Parent full name is required"),
  body("parentPhone")
    .isString()
    .notEmpty()
    .withMessage("Parent phone is required"),
];

exports.updateStudentValidation = [
  param("id").isString().notEmpty().withMessage("Student ID is required"),
  body("enrollmentNo").optional().isString(),
  body("classId").optional().isString(),
  body("parentId").optional().isString(),
  body("fullName").optional().isString(),
  body("email").optional().isEmail().withMessage("Valid email is required"),
  body("phone").optional().isString(),
  body("dateOfBirth")
    .optional()
    .isISO8601()
    .withMessage("Invalid date of birth"),
  body("nrcNumber").optional().isString(),
  body("parentFullName").optional().isString(),
  body("parentPhone").optional().isString(),
];

exports.getStudentValidation = [
  param("id").isString().notEmpty().withMessage("Student ID is required"),
];
