const express = require("express");
const router = express.Router();

const {
  getProfile,
  updateProfile
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");


// ================= PROFILE =================
router.get("/profile", authMiddleware, getProfile);


// ================= UPDATE PROFILE =================
router.put("/profile", authMiddleware, updateProfile);


module.exports = router;