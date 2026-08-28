const express = require("express");
const router = express.Router();

// ================= CONTROLLERS =================
const {
  getTotalUsers,
  getTotalProducts,
  getTotalOrders,
  getTotalRevenue,
} = require("../controllers/adminController");

// ================= MIDDLEWARE =================
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");


// ================= ADMIN DASHBOARD ROUTES =================

// 🔐 TOTAL USERS
router.get(
  "/users",
  authMiddleware,
  roleMiddleware("admin"),
  getTotalUsers
);

// 📦 TOTAL PRODUCTS
router.get(
  "/products",
  authMiddleware,
  roleMiddleware("admin"),
  getTotalProducts
);

// 📦 TOTAL ORDERS
router.get(
  "/orders",
  authMiddleware,
  roleMiddleware("admin"),
  getTotalOrders
);

// 💰 TOTAL REVENUE
router.get(
  "/revenue",
  authMiddleware,
  roleMiddleware("admin"),
  getTotalRevenue
);


// ================= EXPORT =================
module.exports = router;