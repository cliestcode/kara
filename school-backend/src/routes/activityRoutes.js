const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getAllActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
} = require("../controllers/activityController");
const {
  createActivityValidation,
  updateActivityValidation,
  getActivityValidation,
} = require("../validators/activityValidator");

const router = express.Router();

router.use(auth);

router.post(
  "/",
  authorize("ADMIN", "TEACHER"),
  createActivityValidation,
  createActivity,
);
router.put(
  "/:id",
  authorize("ADMIN", "TEACHER"),
  updateActivityValidation,
  updateActivity,
);
router.delete("/:id", authorize("ADMIN", "TEACHER"), deleteActivity);
router.get("/", getAllActivities);
router.get("/:id", getActivityValidation, getActivityById);

module.exports = router;
