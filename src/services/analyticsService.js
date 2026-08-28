const pool = require("../config/db");

// ================= TOTAL REVENUE =================
const getTotalRevenue = async () => {
  const result = await pool.query(
    `SELECT COALESCE(SUM(total_price),0) AS revenue FROM orders`
  );

  return result.rows[0].revenue;
};

// ================= PRODUCT STATS =================
const getProductStats = async () => {
  const result = await pool.query(
    `SELECT 
        p.id,
        p.name,
        SUM(oi.quantity) AS total_sold
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     GROUP BY p.id
     ORDER BY total_sold DESC`
  );

  return result.rows;
};

module.exports = {
  getTotalRevenue,
  getProductStats,
};