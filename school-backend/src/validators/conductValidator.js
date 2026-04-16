const { body, param } = require("express-validator");

exports.createConductValidation = [
  body("studentId").isString().notEmpty().withMessage("Student is required"),
  body("type")
    .isIn(["POSITIVE", "NEGATIVE", "NEUTRAL"])
    .withMessage("Type must be POSITIVE, NEGATIVE, or NEUTRAL"),
  body("title").isString().notEmpty().withMessage("Title is required"),
  body("description").optional().isString(),
  body("date").isString().notEmpty().withMessage("Date is required"),
];

exports.updateConductValidation = [
  param("id").isString().notEmpty(),
  body("studentId").optional().isString(),
  body("type").optional().isIn(["POSITIVE", "NEGATIVE", "NEUTRAL"]),
  body("title").optional().isString(),
  body("description").optional().isString(),
  body("date").optional().isString(),
];

exports.getConductValidation = [param("id").isString().notEmpty()];
