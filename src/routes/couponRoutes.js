const express = require("express");

const router = express.Router();

const {
  createCoupon,
  getAllCoupons,
  getSingleCoupon,
  updateCoupon,
  deleteCoupon,
  applyCoupon,
} = require("../controllers/couponController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");


/**
 * CREATE COUPON (ADMIN)
 */
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  createCoupon
);


/**
 * GET ALL COUPONS
 */
router.get(
  "/",
  getAllCoupons
);


/**
 * GET SINGLE COUPON
 */
router.get(
  "/:id",
  getSingleCoupon
);


/**
 * UPDATE COUPON (ADMIN)
 */
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  updateCoupon
);


/**
 * DELETE COUPON (ADMIN)
 */
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  deleteCoupon
);


/**
 * APPLY COUPON
 */
router.post(
  "/apply",
  authMiddleware,
  applyCoupon
);


module.exports = router;