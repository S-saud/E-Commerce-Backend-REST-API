const express = require("express");
const router = express.Router();

const {
  createProduct,
  getAllProducts,
  searchProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");

// ================= CREATE PRODUCT (ADMIN ONLY) =================
router.post(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  upload.single("image"),
  createProduct
);

// ================= GET ALL PRODUCTS (FILTER + SEARCH) =================
router.get("/", getAllProducts);

// ================= SEARCH =================
router.get("/search", searchProducts);

// ================= SINGLE PRODUCT =================
router.get("/:id", getSingleProduct);

// ================= UPDATE PRODUCT (ADMIN ONLY) =================
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  updateProduct
);

// ================= DELETE PRODUCT (ADMIN ONLY) =================
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deleteProduct
);

module.exports = router;