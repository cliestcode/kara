// src/routes/profileRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const paginate = require("../middleware/paginate");
const { avatarUpload } = require("../lib/upload");
const {
  updateProfile,
  changePassword,
  getAllUsers,
  toggleUserActive,
  uploadAvatar,
  getMe,
} = require("../controllers/profileController");

const {
  updateProfileValidation,
  changePasswordValidation,
} = require("../validators/profileValidator");

const router = express.Router();
router.use(auth);

router.get("/me", getMe);
router.put("/me", updateProfileValidation, updateProfile);
router.put("/me/password", changePasswordValidation, changePassword);
router.post("/me/avatar", avatarUpload, uploadAvatar);
router.get("/users", authorize("ADMIN"), paginate, getAllUsers);
router.patch("/users/:id/toggle-active", authorize("ADMIN"), toggleUserActive);

module.exports = router;
