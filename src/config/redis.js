const { createClient } = require("redis");

// ================= MAIN CLIENT =================
const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

// ================= EVENTS =================
redisClient.on("connect", () => {
  console.log("🟡 Redis Connecting...");
});

redisClient.on("ready", () => {
  console.log("🚀 Redis Ready");
});

redisClient.on("error", (err) => {
  console.error("🔴 Redis Error:", err.message);
});

redisClient.on("end", () => {
  console.log("⚠️ Redis Connection Closed");
});

// ================= CONNECT MAIN =================
const connectRedis = async () => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
      console.log("✅ Redis Connected");
    }
  } catch (error) {
    console.error("❌ Redis Connection Failed:", error.message);
  }
};

// ================= PUB / SUB =================
const publisher = redisClient.duplicate();
const subscriber = redisClient.duplicate();

const connectPubSub = async () => {
  try {
    if (!publisher.isOpen) await publisher.connect();
    if (!subscriber.isOpen) await subscriber.connect();

    console.log("📡 Redis Pub/Sub Ready");
  } catch (error) {
    console.error("❌ Pub/Sub Error:", error.message);
  }
};

// ================= BOOT =================
(async () => {
  await connectRedis();
  await connectPubSub();
})();

module.exports = {
  redisClient,
  publisher,
  subscriber,
};