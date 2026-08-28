const pool = require("../config/db");
const crypto = require("crypto");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const {
  publishEvent,
} = require("../services/eventPublisher");

// ================= CREATE PAYMENT SESSION =================
const createPaymentSession = asyncHandler(async (req, res) => {
  const { order_id, method } = req.body;
  const userId = req.user.id;

  const orderResult = await pool.query(
    `SELECT *
     FROM orders
     WHERE id = $1
     AND user_id = $2`,
    [order_id, userId]
  );

  if (!orderResult.rows.length) {
    throw new AppError("Order not found", 404);
  }

  const order = orderResult.rows[0];

  const transaction_id = crypto.randomUUID();

  const payment = await pool.query(
    `INSERT INTO payments
    (
      order_id,
      user_id,
      amount,
      method,
      status,
      transaction_id
    )
    VALUES ($1,$2,$3,$4,$5,$6)
    RETURNING *`,
    [
      order.id,
      userId,
      order.total_price,
      method,
      "pending",
      transaction_id,
    ]
  );

  return res.status(201).json({
    success: true,
    message: "Payment session created",
    payment: payment.rows[0],
  });
});

// ================= WEBHOOK =================
const confirmPaymentWebhook = asyncHandler(async (req, res) => {
  const { transaction_id, status } = req.body;

  const paymentResult = await pool.query(
    `SELECT *
     FROM payments
     WHERE transaction_id = $1`,
    [transaction_id]
  );

  if (!paymentResult.rows.length) {
    throw new AppError("Payment not found", 404);
  }

  const payment = paymentResult.rows[0];

  await pool.query(
    `UPDATE payments
     SET status = $1
     WHERE transaction_id = $2`,
    [status, transaction_id]
  );

  if (status === "paid") {
    await pool.query(
      `UPDATE orders
       SET payment_status = 'paid'
       WHERE id = $1`,
      [payment.order_id]
    );

    await publishEvent("admin-events", {
      type: "PAYMENT_SUCCESS",
      orderId: payment.order_id,
      transactionId: transaction_id,
      timestamp: new Date(),
    });
  }

  if (status === "failed") {
    await publishEvent("admin-events", {
      type: "PAYMENT_FAILED",
      orderId: payment.order_id,
      transactionId: transaction_id,
      timestamp: new Date(),
    });
  }

  return res.status(200).json({
    success: true,
    message: "Payment updated successfully",
  });
});

// ================= GET PAYMENT STATUS =================
const getPaymentStatus = asyncHandler(async (req, res) => {
  const { order_id } = req.params;

  const result = await pool.query(
    `SELECT *
     FROM payments
     WHERE order_id = $1
     ORDER BY id DESC`,
    [order_id]
  );

  return res.status(200).json({
    success: true,
    payments: result.rows,
  });
});

module.exports = {
  createPaymentSession,
  confirmPaymentWebhook,
  getPaymentStatus,
};