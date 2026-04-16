// src/routes/messageRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getMessages,
  getMessageById,
  sendMessage,
  deleteMessage,
  getMyMessages,
  resendMessage,
} = require("../controllers/messageController");
const {
  sendMessageValidation,
  getMessageValidation,
} = require("../validators/messageValidator");

const router = express.Router();

router.use(auth);

router.get("/inbox", getMyMessages);
router.get("/", authorize("ADMIN"), getMessages);
router.get("/:id", getMessageValidation, getMessageById);
router.post("/", sendMessageValidation, sendMessage);
router.post("/:id/resend", authorize("ADMIN"), resendMessage);
router.delete("/:id", authorize("ADMIN"), deleteMessage);

module.exports = router;
