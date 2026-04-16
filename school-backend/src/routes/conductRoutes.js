const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const {
  getAllConducts,
  getConductById,
  createConduct,
  updateConduct,
  deleteConduct,
} = require("../controllers/conductController");
const {
  createConductValidation,
  updateConductValidation,
  getConductValidation,
} = require("../validators/conductValidator");

const router = express.Router();

router.use(auth);

router.post(
  "/",
  authorize("ADMIN", "TEACHER"),
  createConductValidation,
  createConduct,
);
router.put(
  "/:id",
  authorize("ADMIN", "TEACHER"),
  updateConductValidation,
  updateConduct,
);
router.delete("/:id", authorize("ADMIN", "TEACHER"), deleteConduct);
router.get("/", getAllConducts);
router.get("/:id", getConductValidation, getConductById);

module.exports = router;
