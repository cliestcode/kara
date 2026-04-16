const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getAllLessonPlans,
  getLessonPlanById,
  createLessonPlan,
  updateLessonPlan,
  deleteLessonPlan,
} = require("../controllers/lessonPlanController");
const {
  createLessonPlanValidation,
  updateLessonPlanValidation,
  getLessonPlanValidation,
} = require("../validators/lessonPlanValidator");

const router = express.Router();

router.use(auth);

router.post(
  "/",
  authorize("ADMIN", "TEACHER"),
  createLessonPlanValidation,
  createLessonPlan,
);
router.put(
  "/:id",
  authorize("ADMIN", "TEACHER"),
  updateLessonPlanValidation,
  updateLessonPlan,
);
router.delete("/:id", authorize("ADMIN", "TEACHER"), deleteLessonPlan);
router.get("/", getAllLessonPlans);
router.get("/:id", getLessonPlanValidation, getLessonPlanById);

module.exports = router;
