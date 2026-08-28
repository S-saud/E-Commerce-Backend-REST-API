const asyncHandler = require("../utils/asyncHandler");
const pool = require("../config/db");

// ================= DASHBOARD STATS =================
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    ordersResult,
    revenueResult,
    pendingResult,
    deliveredResult,
    paidResult,
  ] = await Promise.all([
    pool.query("SELECT COUNT(*) FROM orders"),
    pool.query("SELECT COALESCE(SUM(total_price),0) FROM orders"),
    pool.query(
      "SELECT COUNT(*) FROM orders WHERE status = 'pending'"
    ),
    pool.query(
      "SELECT COUNT(*) FROM orders WHERE status = 'delivered'"
    ),
    pool.query(
      "SELECT COUNT(*) FROM orders WHERE payment_status = 'paid'"
    ),
  ]);

  return res.status(200).json({
    success: true,
    stats: {
      totalOrders: Number(ordersResult.rows[0].count),
      totalRevenue: Number(revenueResult.rows[0].coalesce),
      pendingOrders: Number(pendingResult.rows[0].count),
      deliveredOrders: Number(deliveredResult.rows[0].count),
      paidOrders: Number(paidResult.rows[0].count),
    },
  });
});

module.exports = {
  getDashboardStats,
};