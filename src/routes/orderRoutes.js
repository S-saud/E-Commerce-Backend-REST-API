const express = require("express");
const router = express.Router();

// ================= CONTROLLERS =================
const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getMyOrders,
  updatePaymentStatus,
  getOrderHistory,
} = require("../controllers/orderController");

// ================= MIDDLEWARE =================
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const validate = require("../middleware/validate");


// ================= VALIDATION =================
const { orderSchema } = require("../validations/orderValidation");

// ===================================================
// ================= CREATE ORDER ====================
// ===================================================
router.post(
  "/",
  authMiddleware,
  validate(orderSchema),
  createOrder
);

// ===================================================
// ================= MY ORDERS =======================
// ===================================================
router.get("/my", authMiddleware, getMyOrders);

// ===================================================
// ================= ALL ORDERS (ADMIN) ==============
// ===================================================
router.get("/all", authMiddleware, adminMiddleware, getAllOrders);

// ===================================================
// ================= SINGLE ORDER ====================
// ===================================================
router.get("/:id", authMiddleware, getOrderById);

// ===================================================
// ================= UPDATE STATUS ====================
// ===================================================
router.put(
  "/status/:id",
  authMiddleware,
  adminMiddleware,
  updateOrderStatus
);

// ===================================================
// ================= PAYMENT STATUS ===================
// ===================================================
router.put(
  "/payment/:id",
  authMiddleware,
  adminMiddleware,
  updatePaymentStatus
);

// ===================================================
// ================= ORDER HISTORY ====================
// ===================================================
router.get(
  "/history/:id",
  authMiddleware,
  adminMiddleware,
  getOrderHistory
);

module.exports = router;