// src/validators/attendanceValidator.js
const { body, query } = require("express-validator");

exports.markAttendanceValidation = [
  body("studentId").isString().notEmpty().withMessage("Student ID is required"),
  body("classId").isString().notEmpty().withMessage("Class ID is required"),
  body("date").isISO8601().withMessage("Valid date is required"),
  body("status").isBoolean().withMessage("Status (true/false) is required"),
];

exports.bulkAttendanceValidation = [
  body("classId").isString().notEmpty().withMessage("Class ID is required"),
  body("date").isISO8601().withMessage("Valid date is required"),
  body("records").isArray({ min: 1 }).withMessage("Records array is required"),
  body("records.*.studentId")
    .isString()
    .notEmpty()
    .withMessage("Student ID is required"),
  body("records.*.status")
    .isBoolean()
    .withMessage("Status (true/false) is required"),
];
