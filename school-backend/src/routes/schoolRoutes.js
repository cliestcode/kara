const express = require("express");
const router = express.Router();
const schoolController = require("../controllers/schoolController");
const { logoUpload } = require("../lib/upload");
const { authorize } = require("../middleware/role");
const auth = require("../middleware/auth");

router.get("/", auth, schoolController.getSchool);
router.put("/", auth, authorize("ADMIN"), schoolController.updateSchool);
router.post("/logo", auth, authorize("ADMIN"), logoUpload, schoolController.uploadLogo);
router.post("/coat-of-arms", auth, authorize("ADMIN"), logoUpload, schoolController.uploadCoatOfArms);

module.exports = router;
