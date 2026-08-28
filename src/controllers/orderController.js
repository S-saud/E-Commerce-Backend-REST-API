const pool = require("../config/db");
const { addOrderJob } = require("../queues/orderQueue");

// ================= CACHE SERVICE =================
const {
  getCache,
  setCache,
  deleteCache,
} = require("../services/cacheService");


// ================= CREATE ORDER =================
const createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { items, coupon_code } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Items are required",
      });
    }

    let totalPrice = 0;

    // ================= PRODUCT CHECK =================
    for (let item of items) {
      const productCheck = await pool.query(
        "SELECT * FROM products WHERE id = $1",
        [item.product_id]
      );

      if (!productCheck.rows.length) {
        return res.status(400).json({
          success: false,
          message: `Product not found: ${item.product_id}`,
        });
      }

      const product = productCheck.rows[0];
      totalPrice += product.price * item.quantity;
    }

    // ================= COUPON =================
    let discount = 0;

    if (coupon_code) {
      const couponResult = await pool.query(
        "SELECT * FROM coupons WHERE code = $1 AND is_active = true",
        [coupon_code]
      );

      if (couponResult.rows.length > 0) {
        const coupon = couponResult.rows[0];

        if (!coupon.expiry_date || new Date(coupon.expiry_date) > new Date()) {
          discount =
            coupon.discount_type === "percentage"
              ? (totalPrice * coupon.discount_value) / 100
              : coupon.discount_value;
        }
      }
    }

    const finalPrice = totalPrice - discount;

    // ================= CREATE ORDER =================
    const orderResult = await pool.query(
      `INSERT INTO orders 
      (user_id, total_price, status, payment_method, payment_status)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [userId, finalPrice, "pending", "COD", "pending"]
    );

    const order = orderResult.rows[0];

    // ================= ORDER ITEMS =================
    for (let item of items) {
      const productResult = await pool.query(
        "SELECT * FROM products WHERE id = $1",
        [item.product_id]
      );

      const product = productResult.rows[0];

      await pool.query(
        `INSERT INTO order_items 
        (order_id, product_id, quantity, price)
        VALUES ($1, $2, $3, $4)`,
        [order.id, item.product_id, item.quantity, product.price]
      );

      await pool.query(
        `UPDATE products
        SET stock = stock - $1
        WHERE id = $2`,
        [item.quantity, item.product_id]
      );
    }

    // ================= QUEUE =================
    await addOrderJob({
      orderId: order.id,
      userId,
      items,
      finalPrice,
    });

    // ================= CACHE INVALIDATION =================
    await deleteCache(`orders:user:${userId}`);
    await deleteCache("orders:all");

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      order,
      discount,
      finalPrice,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ================= GET ALL ORDERS =================
const getAllOrders = async (req, res) => {
  try {
    const cacheKey = "orders:all";

    const cachedOrders = await getCache(cacheKey);

    if (cachedOrders) {
      return res.status(200).json({
        success: true,
        source: "cache",
        orders: cachedOrders,
      });
    }

    const result = await pool.query(
      `SELECT * FROM orders ORDER BY created_at DESC`
    );

    await setCache(cacheKey, result.rows, 300);

    res.status(200).json({
      success: true,
      source: "db",
      orders: result.rows,
    });

  } catch (error) {
    console.log(error);
  }
};


// ================= GET SINGLE ORDER =================
const getOrderById = async (req, res) => {
  try {
    const orderId = req.params.id;
    const cacheKey = `order:${orderId}`;

    const cachedOrder = await getCache(cacheKey);

    if (cachedOrder) {
      return res.status(200).json({
        success: true,
        source: "cache",
        ...cachedOrder,
      });
    }

    const orderResult = await pool.query(
      "SELECT * FROM orders WHERE id = $1",
      [orderId]
    );

    if (!orderResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const itemsResult = await pool.query(
      `SELECT oi.*, p.name, p.description
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = $1`,
      [orderId]
    );

    const responseData = {
      order: orderResult.rows[0],
      items: itemsResult.rows,
    };

    await setCache(cacheKey, responseData, 600);

    res.status(200).json({
      success: true,
      source: "db",
      ...responseData,
    });

  } catch (error) {
    console.log(error);
  }
};


// ================= UPDATE ORDER STATUS =================
const updateOrderStatus = async (req, res) => {
  try {
    const orderId = req.params.id;
    const { status } = req.body;

    const validStatuses = ["pending", "shipped", "delivered"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const result = await pool.query(
      `UPDATE orders
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [status, orderId]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    await pool.query(
      `INSERT INTO order_status_history (order_id, status)
       VALUES ($1,$2)`,
      [orderId, status]
    );

    // ================= CACHE INVALIDATION =================
    await deleteCache(`order:${orderId}`);
    await deleteCache("orders:all");

    const userOrder = await pool.query(
      "SELECT user_id FROM orders WHERE id = $1",
      [orderId]
    );

    if (userOrder.rows.length) {
      await deleteCache(`orders:user:${userOrder.rows[0].user_id}`);
    }

    res.status(200).json({
      success: true,
      message: "Order status updated",
      order: result.rows[0],
    });

  } catch (error) {
    console.log(error);
  }
};


// ================= MY ORDERS =================
const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const cacheKey = `orders:user:${userId}`;

    const cachedOrders = await getCache(cacheKey);

    if (cachedOrders) {
      return res.status(200).json({
        success: true,
        source: "cache",
        orders: cachedOrders,
      });
    }

    const result = await pool.query(
      `SELECT * FROM orders
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );

    await setCache(cacheKey, result.rows, 300);

    res.status(200).json({
      success: true,
      source: "db",
      orders: result.rows,
    });

  } catch (error) {
    console.log(error);
  }
};


// ================= PAYMENT STATUS =================
const updatePaymentStatus = async (req, res) => {
  try {
    const orderId = req.params.id;
    const { payment_status } = req.body;

    const valid = ["pending", "paid", "failed"];

    if (!valid.includes(payment_status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const result = await pool.query(
      `UPDATE orders
       SET payment_status = $1
       WHERE id = $2
       RETURNING *`,
      [payment_status, orderId]
    );

    // ================= CACHE INVALIDATION =================
    await deleteCache(`order:${orderId}`);
    await deleteCache("orders:all");

    res.status(200).json({
      success: true,
      message: "Payment updated",
      order: result.rows[0],
    });

  } catch (error) {
    console.log(error);
  }
};


// ================= ORDER HISTORY =================
const getOrderHistory = async (req, res) => {
  try {
    const orderId = req.params.id;
    const cacheKey = `order:history:${orderId}`;

    const cachedHistory = await getCache(cacheKey);

    if (cachedHistory) {
      return res.status(200).json({
        success: true,
        source: "cache",
        history: cachedHistory,
      });
    }

    const result = await pool.query(
      `SELECT * FROM order_status_history
       WHERE order_id = $1
       ORDER BY created_at DESC`,
      [orderId]
    );

    await setCache(cacheKey, result.rows, 600);

    res.status(200).json({
      success: true,
      source: "db",
      history: result.rows,
    });

  } catch (error) {
    console.log(error);
  }
};


module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getMyOrders,
  updatePaymentStatus,
  getOrderHistory,
};