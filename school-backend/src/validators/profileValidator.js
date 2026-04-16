// src/validators/profileValidator.js
const { body } = require("express-validator");

exports.updateProfileValidation = [
  body("fullName").optional().isString().isLength({ min: 1, max: 100 }),
  body("phone").optional().isString(),
  body("address").optional().isString(),
  body("dateOfBirth").optional().isISO8601(),
  body("gender").optional().isIn(["Male", "Female", "Other"]),
  body("avatarUrl").optional().isURL(),
];

exports.changePasswordValidation = [
  body("currentPassword")
    .isString()
    .notEmpty()
    .withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters"),
];
