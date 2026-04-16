// src/routes/subjectRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getAllSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} = require("../controllers/subjectController");
const {
  createSubjectValidation,
  updateSubjectValidation,
} = require("../validators/subjectValidator");

const router = express.Router();

router.use(auth);

router.get("/", getAllSubjects);
router.post("/", authorize("ADMIN"), createSubjectValidation, createSubject);
router.put("/:id", authorize("ADMIN"), updateSubjectValidation, updateSubject);
router.delete("/:id", authorize("ADMIN"), deleteSubject);

module.exports = router;
