const pool = require("../config/db");


// ================= BEST SELLING PRODUCTS =================
const bestSellingProducts = async (req, res) => {
  try {

    const result = await pool.query(
      `
      SELECT 
        p.id,
        p.name,
        SUM(oi.quantity) AS total_sold
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      GROUP BY p.id
      ORDER BY total_sold DESC
      LIMIT 10
      `
    );

    res.status(200).json({
      success: true,
      products: result.rows,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ================= TOP REVENUE PRODUCTS =================
const topRevenueProducts = async (req, res) => {
  try {

    const result = await pool.query(
      `
      SELECT 
        p.id,
        p.name,
        SUM(oi.quantity * oi.price) AS revenue
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      GROUP BY p.id
      ORDER BY revenue DESC
      LIMIT 10
      `
    );

    res.status(200).json({
      success: true,
      products: result.rows,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ================= LOW STOCK PRODUCTS =================
const lowStockProducts = async (req, res) => {
  try {

    const result = await pool.query(
      `
      SELECT *
      FROM products
      WHERE stock < 5
      ORDER BY stock ASC
      `
    );

    res.status(200).json({
      success: true,
      products: result.rows,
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
  bestSellingProducts,
  topRevenueProducts,
  lowStockProducts,
};