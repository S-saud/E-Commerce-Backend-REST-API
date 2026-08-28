const express = require("express");
const router = express.Router();

const {
  bestSellingProducts,
  topRevenueProducts,
  lowStockProducts,
} = require("../controllers/productAnalyticsController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");


// ================= BEST SELLING =================
router.get(
  "/best-selling",
  authMiddleware,
  adminMiddleware,
  bestSellingProducts
);


// ================= TOP REVENUE =================
router.get(
  "/top-revenue",
  authMiddleware,
  adminMiddleware,
  topRevenueProducts
);


// ================= LOW STOCK =================
router.get(
  "/low-stock",
  authMiddleware,
  adminMiddleware,
  lowStockProducts
);

module.exports = router;