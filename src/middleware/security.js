const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100, // 100 requests per 15 min
  message: "Too many requests, try again later.",
});

module.exports = {
  helmet,
  limiter,
};