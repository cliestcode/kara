// src/routes/classRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getAllClasses,
  getClassById,
  createClass,
  updateClass,
  deleteClass,
} = require("../controllers/classController");
const {
  createClassValidation,
  updateClassValidation,
  getClassValidation,
} = require("../validators/classValidator");

const router = express.Router();

router.use(auth);

router.post("/", authorize("ADMIN"), createClassValidation, createClass);
router.put("/:id", authorize("ADMIN"), updateClassValidation, updateClass);
router.delete("/:id", authorize("ADMIN"), deleteClass);
router.get("/", getAllClasses);
router.get("/:id", getClassValidation, getClassById);

module.exports = router;
