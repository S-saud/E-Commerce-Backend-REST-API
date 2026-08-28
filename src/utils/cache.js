const { redisClient } = require("../config/redis");

// ================= SET CACHE =================
const setCache = async (key, data, ttl = 60) => {
  try {
    await redisClient.setEx(
      key,
      ttl,
      JSON.stringify(data)
    );
  } catch (err) {
    console.error("Cache Set Error:", err.message);
  }
};

// ================= GET CACHE =================
const getCache = async (key) => {
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    console.error("Cache Get Error:", err.message);
    return null;
  }
};

// ================= DELETE CACHE =================
const deleteCache = async (key) => {
  try {
    await redisClient.del(key);
  } catch (err) {
    console.error("Cache Delete Error:", err.message);
  }
};

// ================= PATTERN DELETE =================
const deletePattern = async (pattern) => {
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length) {
      await redisClient.del(keys);
    }
  } catch (err) {
    console.error("Pattern Delete Error:", err.message);
  }
};

module.exports = {
  setCache,
  getCache,
  deleteCache,
  deletePattern,
};