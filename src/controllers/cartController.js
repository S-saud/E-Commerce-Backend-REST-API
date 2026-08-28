const pool = require("../config/db");


// ================= ADD TO CART =================
const addToCart = async (req, res) => {
  try {

    const userId = req.user.id;
    const { product_id, quantity } = req.body;

    if (!product_id || !quantity) {
      return res.status(400).json({
        success: false,
        message: "Product ID and quantity required",
      });
    }

    // check product exists
    const product = await pool.query(
      "SELECT * FROM products WHERE id = $1",
      [product_id]
    );

    if (!product.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // check if already in cart
    const existing = await pool.query(
      "SELECT * FROM cart WHERE user_id = $1 AND product_id = $2",
      [userId, product_id]
    );

    if (existing.rows.length > 0) {
      // update quantity
      const updated = await pool.query(
        `UPDATE cart
         SET quantity = quantity + $1
         WHERE user_id = $2 AND product_id = $3
         RETURNING *`,
        [quantity, userId, product_id]
      );

      return res.status(200).json({
        success: true,
        message: "Cart updated",
        cart: updated.rows[0],
      });
    }

    // insert new cart item
    const cartItem = await pool.query(
      `INSERT INTO cart (user_id, product_id, quantity)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [userId, product_id, quantity]
    );

    res.status(201).json({
      success: true,
      message: "Added to cart",
      cart: cartItem.rows[0],
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ================= GET CART =================
const getCart = async (req, res) => {
  try {

    const userId = req.user.id;

    const cart = await pool.query(
      `SELECT c.id, c.quantity, p.name, p.price, p.image
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = $1`,
      [userId]
    );

    // total calculation
    let total = 0;

    cart.rows.forEach(item => {
      total += item.price * item.quantity;
    });

    res.status(200).json({
      success: true,
      cart: cart.rows,
      total,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ================= UPDATE CART =================
const updateCart = async (req, res) => {
  try {

    const userId = req.user.id;
    const { product_id, quantity } = req.body;

    const updated = await pool.query(
      `UPDATE cart
       SET quantity = $1
       WHERE user_id = $2 AND product_id = $3
       RETURNING *`,
      [quantity, userId, product_id]
    );

    if (!updated.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Cart updated",
      cart: updated.rows[0],
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ================= REMOVE FROM CART =================
const removeFromCart = async (req, res) => {
  try {

    const userId = req.user.id;
    const { product_id } = req.body;

    const deleted = await pool.query(
      `DELETE FROM cart
       WHERE user_id = $1 AND product_id = $2
       RETURNING *`,
      [userId, product_id]
    );

    if (!deleted.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      });
    }

    res.status(200).json({
      success: true,
      message: "Removed from cart",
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
  addToCart,
  getCart,
  updateCart,
  removeFromCart
};