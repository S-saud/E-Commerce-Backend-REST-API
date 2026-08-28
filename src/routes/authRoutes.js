const express = require("express");
const router = express.Router();

// ================= CONTROLLERS =================
const {
  registerUser,
  loginUser,
  changePassword,
  refreshTokenHandler,
  forgotPassword,
  verifyOtp,
  resetPassword,
  logoutUser,
} = require("../controllers/authController");

// ================= MIDDLEWARE =================
const authMiddleware = require("../middleware/authMiddleware");


// ================= HEALTH CHECK (AUTH MODULE TEST) =================
router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Auth routes working 🚀",
  });
});


// ================= AUTH ROUTES =================

// 🔐 REGISTER
router.post("/register", registerUser);

// 🔐 LOGIN
router.post("/login", loginUser);

// 🔄 REFRESH TOKEN (SESSION RENEW)
router.post("/refresh-token", refreshTokenHandler);

// 🚪 LOGOUT (NEW - IMPORTANT)
router.post("/logout", authMiddleware, logoutUser);


// ================= PASSWORD MANAGEMENT =================

// 🔑 FORGOT PASSWORD (OTP SEND)
router.post("/forgot-password", forgotPassword);

// 🔑 VERIFY OTP
router.post("/verify-otp", verifyOtp);

// 🔑 RESET PASSWORD (AFTER OTP)
router.post("/reset-password", resetPassword);

// 🔑 CHANGE PASSWORD (LOGGED IN USER)
router.put("/change-password", authMiddleware, changePassword);


// ================= EXPORT =================
module.exports = router;