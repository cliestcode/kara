// src/routes/timetableRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getTimetable,
  createTimetableEntry,
  updateTimetableEntry,
  deleteTimetableEntry,
  getMyTimetable,
} = require("../controllers/timetableController");
const {
  createTimetableValidation,
  updateTimetableValidation,
} = require("../validators/timetableValidator");

const router = express.Router();

router.use(auth);

router.get("/my", getMyTimetable);
router.get("/", getTimetable);
router.post(
  "/",
  authorize("ADMIN"),
  createTimetableValidation,
  createTimetableEntry,
);
router.put(
  "/:id",
  authorize("ADMIN"),
  updateTimetableValidation,
  updateTimetableEntry,
);
router.delete("/:id", authorize("ADMIN"), deleteTimetableEntry);

module.exports = router;
