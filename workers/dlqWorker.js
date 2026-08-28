const { Worker } = require("bullmq");

const dlqWorker = new Worker(
  "failedJobs",
  async (job) => {
    console.log("📦 Storing failed job:", job.data);

    // yahan tum DB me save kar sakte ho
  },
  {
    connection: {
      host: "127.0.0.1",
      port: 6379,
    },
  }
);

module.exports = dlqWorker;