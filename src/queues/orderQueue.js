const { Queue } = require("bullmq");
const connection = require("./connection");

// ================= ORDER QUEUE =================
const orderQueue = new Queue("orderQueue", {
  connection,

  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});

// ================= ADD ORDER JOB =================
const addOrderJob = async (data) => {
  return await orderQueue.add("process-order", data);
};

module.exports = {
  orderQueue,
  addOrderJob,
};