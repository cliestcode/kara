// src/routes/feeRoutes.js
const express = require("express");
const auth = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const paginate = require("../middleware/paginate");
const {
  getFees,
  getFeeById,
  createFee,
  recordPayment,
  deleteFee,
  getFeeSummary,
} = require("../controllers/feeController");
const {
  createFeeValidation,
  recordPaymentValidation,
} = require("../validators/feeValidator");

const router = express.Router();

router.use(auth);

router.get("/summary", authorize("ADMIN"), getFeeSummary);
router.get("/", paginate, getFees);
router.get("/:id", getFeeById);
router.post("/", authorize("ADMIN"), createFeeValidation, createFee);
router.post(
  "/:id/pay",
  authorize("ADMIN"),
  recordPaymentValidation,
  recordPayment,
);
router.delete("/:id", authorize("ADMIN"), deleteFee);

module.exports = router;
