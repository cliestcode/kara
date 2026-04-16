const express = require("express");
const router = express.Router();
const schoolController = require("../controllers/schoolController");
const { logoUpload } = require("../lib/upload");
const { authorize } = require("../middleware/role");
const auth = require("../middleware/auth");

// Get school details (auth required so req.user is set)
// Disable ETag and Last-Modified for this route to prevent 304
router.get(
  "/",
  (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    res.removeHeader && res.removeHeader("ETag");
    res.removeHeader && res.removeHeader("Last-Modified");
    next();
  },
  auth,
  schoolController.getSchool,
);
// Update school details (auth + admin)
router.put("/", auth, authorize("ADMIN"), schoolController.updateSchool);

module.exports = router;

// Upload school logo
router.post(
  "/logo",
  auth,
  authorize("ADMIN"),
  logoUpload,
  schoolController.uploadLogo,
);
// Upload coat of arms (reusing logo logic, but can be separated if needed)
router.post(
  "/coat-of-arms",
  auth,
  authorize("ADMIN"),
  logoUpload,
  schoolController.uploadCoatOfArms,
);
