const { Worker } = require("bullmq");
const pool = require("../config/db");

const { addEmailJob } = require("../queues/emailQueue");
const connection = require("../queues/connection");

const { emitOrderUpdate } = require("../services/socketService");

const orderWorker = new Worker(
  "orderQueue",
  async (job) => {
    const { orderId, userId, email } = job.data;

    console.log(`🛒 Processing order ${orderId}`);

    // ================= GET USER =================
    const userResult = await pool.query(
      "SELECT email FROM users WHERE id = $1",
      [userId]
    );

    if (!userResult.rows.length) {
      throw new Error("User not found");
    }

    const userEmail = userResult.rows[0].email || email;

    // ================= UPDATE ORDER =================
    const updatedOrder = await pool.query(
      `UPDATE orders
       SET status = 'processing'
       WHERE id = $1
       RETURNING *`,
      [orderId]
    );

    if (!updatedOrder.rows.length) {
      throw new Error("Order not found");
    }

    const order = updatedOrder.rows[0];

    // ================= SOCKET EMIT =================
    emitOrderUpdate({
      ...order,
      userId,
    });

    // ================= EMAIL JOB =================
    await addEmailJob({
      email: userEmail,
      subject: "Order Confirmed 🎉",
      html: `
        <h1>🎉 Order Confirmed</h1>
        <p>Your order ID: <b>${orderId}</b></p>
        <p>Status: <b>Processing</b></p>
      `,
    });

    console.log(`✅ Order ${orderId} processed`);

    return order;
  },
  {
    connection,
  }
);

// ================= EVENTS =================
orderWorker.on("completed", (job) => {
  console.log(`✅ Order Job Completed: ${job.id}`);
});

orderWorker.on("failed", (job, err) => {
  console.error(`❌ Order Job Failed: ${job?.id}`);
  console.error("Error:", err.message);
});

module.exports = orderWorker;