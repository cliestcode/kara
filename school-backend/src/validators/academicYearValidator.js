// src/validators/academicYearValidator.js
const { body, param } = require("express-validator");

exports.createAcademicYearValidation = [
  body("name")
    .isString()
    .notEmpty()
    .withMessage("Name is required (e.g., 2025-2026)"),
  body("startDate").isISO8601().withMessage("Valid start date is required"),
  body("endDate").isISO8601().withMessage("Valid end date is required"),
  body("isCurrent").optional().isBoolean(),
];

exports.updateAcademicYearValidation = [
  param("id").isString().notEmpty(),
  body("name").optional().isString(),
  body("startDate").optional().isISO8601(),
  body("endDate").optional().isISO8601(),
  body("isCurrent").optional().isBoolean(),
];

exports.createTermValidation = [
  body("name").isString().notEmpty().withMessage("Term name is required"),
  body("academicYearId")
    .isString()
    .notEmpty()
    .withMessage("Academic Year ID is required"),
  body("startDate").isISO8601().withMessage("Valid start date is required"),
  body("endDate").isISO8601().withMessage("Valid end date is required"),
];

exports.updateTermValidation = [
  param("id").isString().notEmpty(),
  body("name").optional().isString(),
  body("startDate").optional().isISO8601(),
  body("endDate").optional().isISO8601(),
];
