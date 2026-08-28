const express = require("express");
const router = express.Router();

const {
  addToCart,
  getCart,
  updateCart,
  removeFromCart
} = require("../controllers/cartController");

const authMiddleware = require("../middleware/authMiddleware");


// ================= CART ROUTES =================

// Add item
router.post("/add", authMiddleware, addToCart);

// View cart
router.get("/", authMiddleware, getCart);

// Update quantity
router.put("/update", authMiddleware, updateCart);

// Remove item
router.delete("/remove", authMiddleware, removeFromCart);

module.exports = router;