const pool = require("../config/db");


// ================= TOTAL USERS =================
const getTotalUsers = async (req, res) => {
  try {

    const result = await pool.query(
      "SELECT COUNT(*) FROM users"
    );

    res.status(200).json({
      success: true,
      totalUsers: parseInt(result.rows[0].count),
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ================= TOTAL PRODUCTS =================
const getTotalProducts = async (req, res) => {
  try {

    const result = await pool.query(
      "SELECT COUNT(*) FROM products"
    );

    res.status(200).json({
      success: true,
      totalProducts: parseInt(result.rows[0].count),
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ================= TOTAL ORDERS =================
const getTotalOrders = async (req, res) => {
  try {

    const result = await pool.query(
      "SELECT COUNT(*) FROM orders"
    );

    res.status(200).json({
      success: true,
      totalOrders: parseInt(result.rows[0].count),
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ================= TOTAL REVENUE =================
const getTotalRevenue = async (req, res) => {
  try {

    const result = await pool.query(
      "SELECT COALESCE(SUM(total_price), 0) AS total FROM orders"
    );

    res.status(200).json({
      success: true,
      totalRevenue: Number(result.rows[0].total),
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ================= EXPORT =================
module.exports = {
  getTotalUsers,
  getTotalProducts,
  getTotalOrders,
  getTotalRevenue,
};