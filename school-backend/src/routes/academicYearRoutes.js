// src/routes/academicYearRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getAllAcademicYears,
  createAcademicYear,
  updateAcademicYear,
  deleteAcademicYear,
  createTerm,
  updateTerm,
  deleteTerm,
} = require("../controllers/academicYearController");
const {
  createAcademicYearValidation,
  updateAcademicYearValidation,
  createTermValidation,
  updateTermValidation,
} = require("../validators/academicYearValidator");

const router = express.Router();

router.use(auth);

// Academic Years
router.get("/", getAllAcademicYears);
router.post(
  "/",
  authorize("ADMIN"),
  createAcademicYearValidation,
  createAcademicYear,
);
router.put(
  "/:id",
  authorize("ADMIN"),
  updateAcademicYearValidation,
  updateAcademicYear,
);
router.delete("/:id", authorize("ADMIN"), deleteAcademicYear);

// Terms
router.post("/terms", authorize("ADMIN"), createTermValidation, createTerm);
router.put("/terms/:id", authorize("ADMIN"), updateTermValidation, updateTerm);
router.delete("/terms/:id", authorize("ADMIN"), deleteTerm);

module.exports = router;
