const { body, param } = require("express-validator");

exports.createLessonPlanValidation = [
  body("classId").isString().notEmpty().withMessage("Class is required"),
  body("subject").isString().notEmpty().withMessage("Subject is required"),
  body("title").isString().notEmpty().withMessage("Title is required"),
  body("description").optional().isString(),
  body("objectives").optional().isString(),
  body("materials").optional().isString(),
  body("date").isString().notEmpty().withMessage("Date is required"),
];

exports.updateLessonPlanValidation = [
  param("id").isString().notEmpty(),
  body("classId").optional().isString(),
  body("subject").optional().isString(),
  body("title").optional().isString(),
  body("description").optional().isString(),
  body("objectives").optional().isString(),
  body("materials").optional().isString(),
  body("date").optional().isString(),
];

exports.getLessonPlanValidation = [param("id").isString().notEmpty()];
