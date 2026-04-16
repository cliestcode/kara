// src/validators/gradeValidator.js
const { body, param } = require("express-validator");

exports.createGradeValidation = [
  body("studentId").isString().notEmpty().withMessage("Student ID is required"),
  body("subject").isString().notEmpty().withMessage("Subject is required"),
  body("exam").isString().notEmpty().withMessage("Exam type is required"),
  body("marks")
    .isFloat({ min: 0 })
    .withMessage("Marks must be a non-negative number"),
  body("maxMarks")
    .isFloat({ min: 0 })
    .withMessage("Max marks must be a non-negative number"),
];

exports.updateGradeValidation = [
  param("id").isString().notEmpty().withMessage("Grade ID is required"),
  body("subject").optional().isString(),
  body("exam").optional().isString(),
  body("marks").optional().isFloat({ min: 0 }),
  body("maxMarks").optional().isFloat({ min: 0 }),
];

exports.getGradeValidation = [
  param("id").isString().notEmpty().withMessage("Grade ID is required"),
];
