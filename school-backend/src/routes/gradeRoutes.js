// src/routes/gradeRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getGrades,
  getGradeById,
  createGrade,
  updateGrade,
  deleteGrade,
} = require("../controllers/gradeController");
const {
  createGradeValidation,
  updateGradeValidation,
  getGradeValidation,
} = require("../validators/gradeValidator");

const router = express.Router();

router.use(auth);

router.post(
  "/",
  authorize("ADMIN", "TEACHER"),
  createGradeValidation,
  createGrade,
);
router.put(
  "/:id",
  authorize("ADMIN", "TEACHER"),
  updateGradeValidation,
  updateGrade,
);
router.delete("/:id", authorize("ADMIN"), deleteGrade);
router.get("/", getGrades);
router.get("/:id", getGradeValidation, getGradeById);

module.exports = router;
