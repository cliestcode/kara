// src/validators/feeValidator.js
const { body, param } = require("express-validator");

exports.createFeeValidation = [
  body("studentId").isString().notEmpty().withMessage("Student ID is required"),
  body("description")
    .isString()
    .notEmpty()
    .withMessage("Description is required"),
  body("amount")
    .isFloat({ min: 0 })
    .withMessage("Amount must be a positive number"),
  body("dueDate").isISO8601().withMessage("Valid due date is required"),
  body("termId").optional().isString(),
];

exports.recordPaymentValidation = [
  param("id").isString().notEmpty().withMessage("Fee ID is required"),
  body("amount")
    .isFloat({ min: 0.01 })
    .withMessage("Payment amount must be greater than 0"),
];
