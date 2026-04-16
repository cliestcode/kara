// src/validators/announcementValidator.js
const { body, param } = require("express-validator");

exports.createAnnouncementValidation = [
  body("title").isString().notEmpty().withMessage("Title is required"),
  body("content").isString().notEmpty().withMessage("Content is required"),
  body("targetRole")
    .optional({ values: "null" })
    .isIn(["ADMIN", "TEACHER", "STUDENT", "PARENT"]),
  body("isPinned").optional().isBoolean(),
];

exports.updateAnnouncementValidation = [
  param("id").isString().notEmpty(),
  body("title").optional().isString(),
  body("content").optional().isString(),
  body("targetRole")
    .optional({ values: "null" })
    .isIn(["ADMIN", "TEACHER", "STUDENT", "PARENT"]),
  body("isPinned").optional().isBoolean(),
];
