const { redisClient } = require("../config/redis");

// ================= SET CACHE =================
const setCache = async (key, data, ttl = 300) => {
  try {
    await redisClient.setEx(
      key,
      ttl,
      JSON.stringify(data)
    );
  } catch (error) {
    console.error("Cache Set Error:", error.message);
  }
};

// ================= GET CACHE =================
const getCache = async (key) => {
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error("Cache Get Error:", error.message);
    return null;
  }
};

// ================= DELETE CACHE =================
const deleteCache = async (key) => {
  try {
    await redisClient.del(key);
  } catch (error) {
    console.error("Cache Delete Error:", error.message);
  }
};

module.exports = {
  setCache,
  getCache,
  deleteCache,
};