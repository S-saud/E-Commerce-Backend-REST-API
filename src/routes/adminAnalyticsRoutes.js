const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getTopProducts,
} = require("../controllers/adminAnalyticsController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");


// ================= DASHBOARD STATS =================
router.get(
  "/dashboard",
  authMiddleware,
  adminMiddleware,
  getDashboardStats
);


// ================= TOP PRODUCTS =================
router.get(
  "/top-products",
  authMiddleware,
  adminMiddleware,
  getTopProducts
);

module.exports = router;