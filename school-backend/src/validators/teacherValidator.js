// src/validators/teacherValidator.js
const { body, param } = require("express-validator");

exports.createTeacherValidation = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password")
    .isString()
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("fullName").isString().notEmpty().withMessage("Full name is required"),
  body("employeeId")
    .isString()
    .notEmpty()
    .withMessage("Employee ID is required"),
  body("subject").optional().isString(),
  body("dateOfBirth")
    .optional()
    .isISO8601()
    .withMessage("Invalid date of birth"),
  body("nrcNumber").optional().isString(),
];

exports.updateTeacherValidation = [
  param("id").isString().notEmpty().withMessage("Teacher ID is required"),
  body("employeeId").optional().isString(),
  body("subject").optional().isString(),
  body("fullName").optional().isString(),
  body("email").optional().isEmail().withMessage("Valid email is required"),
  body("phone").optional().isString(),
  body("dateOfBirth")
    .optional()
    .isISO8601()
    .withMessage("Invalid date of birth"),
  body("nrcNumber").optional().isString(),
];

exports.getTeacherValidation = [
  param("id").isString().notEmpty().withMessage("Teacher ID is required"),
];
