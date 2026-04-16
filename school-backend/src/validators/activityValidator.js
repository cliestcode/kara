const { body, param } = require("express-validator");

exports.createActivityValidation = [
  body("studentId").isString().notEmpty().withMessage("Student is required"),
  body("name").isString().notEmpty().withMessage("Activity name is required"),
  body("category").optional().isString(),
  body("description").optional().isString(),
  body("startDate").isString().notEmpty().withMessage("Start date is required"),
  body("endDate").optional().isString(),
  body("achievement").optional().isString(),
];

exports.updateActivityValidation = [
  param("id").isString().notEmpty(),
  body("studentId").optional().isString(),
  body("name").optional().isString(),
  body("category").optional().isString(),
  body("description").optional().isString(),
  body("startDate").optional().isString(),
  body("endDate").optional().isString(),
  body("achievement").optional().isString(),
];

exports.getActivityValidation = [param("id").isString().notEmpty()];
