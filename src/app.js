const express = require("express");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const helmet = require("helmet");
const compression = require("compression");
const cors = require("cors");
const xss = require("xss-clean");

const rateLimiter = require("./middleware/rateLimiter");
const requestLogger = require("./middleware/requestLogger");
const logger = require("./utils/logger");

// ================= ROUTES =================
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const cartRoutes = require("./routes/cartRoutes");
const adminRoutes = require("./routes/adminRoutes");

const analyticsRoutes = require("./routes/analyticsRoutes");
const productAnalyticsRoutes = require("./routes/productAnalyticsRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// ================= TRUST PROXY (IMPORTANT FOR RATE LIMITING) =================
app.set("trust proxy", 1);

// ================= SECURITY HEADERS =================
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// ================= CORS =================
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    credentials: true,
  })
);

// ================= BODY PARSER =================
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

// ================= XSS PROTECTION =================
app.use(xss());

// ================= COMPRESSION =================
app.use(compression());

// ================= RATE LIMITING =================
app.use(rateLimiter);

// ================= LOGGING =================

// HTTP logs
app.use(morgan("dev"));

// structured logs (only important requests)
app.use((req, res, next) => {
  if (req.url !== "/") {
    logger.info(`${req.method} ${req.url}`);
  }
  next();
});

app.use(requestLogger);

// ================= ROUTES =================
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);
app.use("/dminapi/a", adminRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/analytics/products", productAnalyticsRoutes);
app.use("/api/payment", paymentRoutes);

// ================= HEALTH CHECK =================
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API Running 🚀",
  });
});

// ================= 404 HANDLER =================
app.use(notFound);

// ================= GLOBAL ERROR HANDLER =================
app.use((err, req, res, next) => {
  logger.error(`${err.message} | ${req.method} ${req.url}`);

  return errorHandler(err, req, res, next);
});

module.exports = app;