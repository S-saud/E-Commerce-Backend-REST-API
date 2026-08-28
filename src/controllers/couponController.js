const pool = require("../config/db");

const createCoupon = async (req, res) => {
  try {
    const {
      code,
      discount_type,
      discount_value,
      min_order_amount,
      expiry_date,
    } = req.body;

    const existing = await pool.query(
      "SELECT * FROM coupons WHERE code = $1",
      [code]
    );

    if (existing.rows.length) {
      return res.status(400).json({
        success: false,
        message: "Coupon already exists",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO coupons
      (code, discount_type, discount_value, min_order_amount, expiry_date)
      VALUES ($1,$2,$3,$4,$5)
      RETURNING *
      `,
      [code, discount_type, discount_value, min_order_amount, expiry_date]
    );

    res.status(201).json({
      success: true,
      coupon: result.rows[0],
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

const getAllCoupons = async (req, res) => {
  const result = await pool.query("SELECT * FROM coupons ORDER BY created_at DESC");
  res.json({ success: true, coupons: result.rows });
};

const getSingleCoupon = async (req, res) => {
  const result = await pool.query("SELECT * FROM coupons WHERE id=$1", [req.params.id]);
  res.json({ success: true, coupon: result.rows[0] });
};

const updateCoupon = async (req, res) => {
  const { id } = req.params;
  const {
    code,
    discount_type,
    discount_value,
    min_order_amount,
    expiry_date,
    is_active,
  } = req.body;

  const result = await pool.query(
    `
    UPDATE coupons
    SET code=$1, discount_type=$2, discount_value=$3,
        min_order_amount=$4, expiry_date=$5, is_active=$6
    WHERE id=$7
    RETURNING *
    `,
    [code, discount_type, discount_value, min_order_amount, expiry_date, is_active, id]
  );

  res.json({ success: true, coupon: result.rows[0] });
};

const deleteCoupon = async (req, res) => {
  await pool.query("DELETE FROM coupons WHERE id=$1", [req.params.id]);
  res.json({ success: true, message: "Deleted" });
};

const applyCoupon = async (req, res) => {
  const { code, totalAmount } = req.body;

  const result = await pool.query(
    "SELECT * FROM coupons WHERE code=$1 AND is_active=true",
    [code]
  );

  if (!result.rows.length) {
    return res.status(404).json({ success: false, message: "Invalid coupon" });
  }

  const coupon = result.rows[0];

  let discount = 0;

  if (coupon.discount_type === "percentage") {
    discount = (totalAmount * coupon.discount_value) / 100;
  } else {
    discount = coupon.discount_value;
  }

  res.json({
    success: true,
    discount,
    finalAmount: totalAmount - discount,
  });
};

module.exports = {
  createCoupon,
  getAllCoupons,
  getSingleCoupon,
  updateCoupon,
  deleteCoupon,
  applyCoupon,
};