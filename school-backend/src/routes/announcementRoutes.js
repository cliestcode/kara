// src/routes/announcementRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const paginate = require("../middleware/paginate");
const {
  getAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} = require("../controllers/announcementController");
const {
  createAnnouncementValidation,
  updateAnnouncementValidation,
} = require("../validators/announcementValidator");

const router = express.Router();

router.use(auth);

router.get("/", paginate, getAnnouncements);
router.get("/:id", getAnnouncementById);
router.post(
  "/",
  authorize("ADMIN", "TEACHER"),
  createAnnouncementValidation,
  createAnnouncement,
);
router.put(
  "/:id",
  authorize("ADMIN", "TEACHER"),
  updateAnnouncementValidation,
  updateAnnouncement,
);
router.delete("/:id", authorize("ADMIN"), deleteAnnouncement);

module.exports = router;
