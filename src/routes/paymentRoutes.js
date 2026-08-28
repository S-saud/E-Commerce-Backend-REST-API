const express = require("express");
const router = express.Router();

const {
  createPaymentSession,
  confirmPaymentWebhook,
  getPaymentStatus,
} = require("../controllers/paymentController");

const authMiddleware = require("../middleware/authMiddleware");

// ================= CREATE PAYMENT =================
router.post(
  "/create",
  authMiddleware,
  createPaymentSession
);

// ================= PAYMENT WEBHOOK =================
router.post(
  "/webhook",
  confirmPaymentWebhook
);

// ================= PAYMENT STATUS =================
router.get(
  "/status/:order_id",
  authMiddleware,
  getPaymentStatus
);

module.exports = router;