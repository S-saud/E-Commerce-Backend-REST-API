const { Queue } = require("bullmq");
const connection = require("./connection");

// ================= EMAIL QUEUE =================
const emailQueue = new Queue("emailQueue", {
  connection,

  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: "exponential",
      delay: 3000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});

// ================= ADD EMAIL JOB =================
const addEmailJob = async (data) => {
  return await emailQueue.add("send-email", data);
};

module.exports = {
  emailQueue,
  addEmailJob,
};