// src/validators/timetableValidator.js
const { body, param } = require("express-validator");

const DAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

exports.createTimetableValidation = [
  body("classId").isString().notEmpty().withMessage("Class ID is required"),
  body("subjectId").isString().notEmpty().withMessage("Subject ID is required"),
  body("teacherId").isString().notEmpty().withMessage("Teacher ID is required"),
  body("day").isIn(DAYS).withMessage("Valid day is required"),
  body("startTime")
    .matches(timeRegex)
    .withMessage("Start time must be HH:MM format"),
  body("endTime")
    .matches(timeRegex)
    .withMessage("End time must be HH:MM format"),
  body("room").optional().isString(),
];

exports.updateTimetableValidation = [
  param("id").isString().notEmpty(),
  body("classId").optional().isString(),
  body("subjectId").optional().isString(),
  body("teacherId").optional().isString(),
  body("day").optional().isIn(DAYS),
  body("startTime").optional().matches(timeRegex),
  body("endTime").optional().matches(timeRegex),
  body("room").optional().isString(),
];
