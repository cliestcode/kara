// src/validators/messageValidator.js
const { body, param } = require("express-validator");

exports.sendMessageValidation = [
  body("receiverId")
    .isString()
    .notEmpty()
    .withMessage("Receiver ID is required"),
  body("body").isString().notEmpty().withMessage("Message body is required"),
  body("type")
    .isIn(["SMS", "WHATSAPP", "EMAIL", "PUSH"])
    .withMessage("Valid message type is required"),
  body("subject").optional().isString(),
];

exports.getMessageValidation = [
  param("id").isString().notEmpty().withMessage("Message ID is required"),
];
