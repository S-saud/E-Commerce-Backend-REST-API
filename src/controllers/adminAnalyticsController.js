const pool = require("../config/db");

// CACHE
const {
  getCache,
  setCache,
} = require("../services/cacheService");


// ================= DASHBOARD SUMMARY =================
const getDashboardStats = async (req, res) => {
  try {
    const cacheKey = "analytics:dashboard:stats";

    // ================= CHECK CACHE =================
    const cached = await getCache(cacheKey);

    if (cached) {
      return res.status(200).json({
        success: true,
        source: "cache",
        stats: cached.stats,
        latestOrders: cached.latestOrders,
      });
    }

    // ================= DB QUERIES =================
    const users = await pool.query("SELECT COUNT(*) FROM users");
    const products = await pool.query("SELECT COUNT(*) FROM products");
    const orders = await pool.query("SELECT COUNT(*) FROM orders");

    const revenue = await pool.query(
      "SELECT COALESCE(SUM(total_price),0) AS total FROM orders"
    );

    const latestOrders = await pool.query(
      `SELECT id, user_id, total_price, status, created_at
       FROM orders
       ORDER BY created_at DESC
       LIMIT 5`
    );

    const responseData = {
      stats: {
        totalUsers: parseInt(users.rows[0].count),
        totalProducts: parseInt(products.rows[0].count),
        totalOrders: parseInt(orders.rows[0].count),
        totalRevenue: parseFloat(revenue.rows[0].total),
      },
      latestOrders: latestOrders.rows,
    };

    // ================= SET CACHE =================
    await setCache(cacheKey, responseData, 300); // 5 min

    return res.status(200).json({
      success: true,
      source: "db",
      ...responseData,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ================= TOP SELLING PRODUCTS =================
const getTopProducts = async (req, res) => {
  try {
    const cacheKey = "analytics:top-products";

    // ================= CHECK CACHE =================
    const cached = await getCache(cacheKey);

    if (cached) {
      return res.status(200).json({
        success: true,
        source: "cache",
        topProducts: cached,
      });
    }

    const result = await pool.query(
      `SELECT 
        p.id,
        p.name,
        SUM(oi.quantity) AS total_sold
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       GROUP BY p.id, p.name
       ORDER BY total_sold DESC
       LIMIT 5`
    );

    // ================= SET CACHE =================
    await setCache(cacheKey, result.rows, 300);

    return res.status(200).json({
      success: true,
      source: "db",
      topProducts: result.rows,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


module.exports = {
  getDashboardStats,
  getTopProducts,
};