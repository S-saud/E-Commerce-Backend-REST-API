const adminMiddleware = (req, res, next) => {
  try {

    // ================= CHECK USER EXISTS =================
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - Please login first",
      });
    }

    // ================= CHECK ROLE =================
    const { role } = req.user;

    if (!role) {
      return res.status(403).json({
        success: false,
        message: "Access denied - role missing",
      });
    }

    // ================= ADMIN VALIDATION =================
    if (role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access only",
      });
    }

    next();

  } catch (error) {
    console.log("Admin Middleware Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

module.exports = adminMiddleware;