const pool = require("../config/db");
const { addOrderJob } = require("../queues/orderQueue");

// ================= CREATE ORDER =================
const createOrderService = async (userId, items, total) => {
  // 1️⃣ SAVE ORDER IN DATABASE
  const result = await pool.query(
    `INSERT INTO orders (user_id, total_price, status)
     VALUES ($1,$2,$3)
     RETURNING *`,
    [userId, total, "pending"]
  );

  const order = result.rows[0];

  // 2️⃣ ADD ORDER TO QUEUE (ASYNC PROCESSING)
  await addOrderJob({
    orderId: order.id,
    userId,
    items,
    total,
  });

  return order;
};

module.exports = {
  createOrderService,
};