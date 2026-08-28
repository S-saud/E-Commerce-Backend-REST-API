const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
} = require("../controllers/analyticsController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// ================= ADMIN DASHBOARD =================
router.get(
  "/dashboard",
  authMiddleware,
  adminMiddleware,
  getDashboardStats
);

module.exports = router;