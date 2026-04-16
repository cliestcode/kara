// src/routes/idCardRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  generateIdCardPdf,
  generateIdCardImage,
} = require("../controllers/idCardController");

const router = express.Router();

// Only admins can generate ID cards
router.get("/:studentId/pdf", auth, authorize("ADMIN"), generateIdCardPdf);
router.get("/:studentId/image", auth, authorize("ADMIN"), generateIdCardImage);

module.exports = router;
