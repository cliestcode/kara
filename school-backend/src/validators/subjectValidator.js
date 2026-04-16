// src/validators/subjectValidator.js
const { body, param } = require("express-validator");

exports.createSubjectValidation = [
  body("name").isString().notEmpty().withMessage("Subject name is required"),
  body("code").isString().notEmpty().withMessage("Subject code is required"),
];

exports.updateSubjectValidation = [
  param("id").isString().notEmpty(),
  body("name").optional().isString(),
  body("code").optional().isString(),
];
