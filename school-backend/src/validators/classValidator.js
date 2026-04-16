// src/validators/classValidator.js
const { body, param } = require("express-validator");

exports.createClassValidation = [
  body("name").isString().notEmpty().withMessage("Class name is required"),
  body("section").optional().isString(),
  body("teacherId").optional().isString(),
];

exports.updateClassValidation = [
  param("id").isString().notEmpty().withMessage("Class ID is required"),
  body("name").optional().isString(),
  body("teacherId").optional().isString(),
];

exports.getClassValidation = [
  param("id").isString().notEmpty().withMessage("Class ID is required"),
];
