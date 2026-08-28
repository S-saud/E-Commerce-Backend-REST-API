const rateLimit = require("express-rate-limit");
const RedisStore = require("rate-limit-redis").default;
const { redisClient } = require("../config/redis");

// ================= RATE LIMITER =================
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // limit per IP

  standardHeaders: true,
  legacyHeaders: false,

  // ================= REDIS STORE =================
  store: new RedisStore({
    sendCommand: (...args) => {
      try {
        return redisClient.sendCommand(args);
      } catch (err) {
        console.error("RateLimiter Redis Error:", err.message);
        throw err;
      }
    },
  }),

  // ================= CUSTOM RESPONSE =================
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: "Too many requests. Please slow down.",
    });
  },

  // ================= SAFETY =================
  skipFailedRequests: false,
  skipSuccessfulRequests: false,
});

module.exports = limiter;