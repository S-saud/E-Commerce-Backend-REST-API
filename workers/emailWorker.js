const { Worker } = require("bullmq");
const { sendEmail } = require("../src/utils/mailer");
const { emailQueue } = require("../queues/emailQueue");
const connection = require("../queues/connection");

const emailWorker = new Worker(
  "emailQueue",
  async (job) => {
    const { email, subject, html } = job.data;

    await sendEmail({
      to: email,
      subject,
      html,
    });

    console.log(`📧 Email sent to ${email}`);
  },
  {
    connection,
  }
);

// ================= FAILED JOB =================
emailWorker.on("failed", async (job, err) => {
  console.error(`❌ Email failed: ${job?.id}`);
  console.error(err.message);

  try {
    await emailQueue.add("failed-email", {
      originalData: job?.data,
      error: err.message,
      failedAt: new Date(),
    });
  } catch (queueError) {
    console.error(
      "❌ Failed to push job to DLQ:",
      queueError.message
    );
  }
});

emailWorker.on("completed", (job) => {
  console.log(`✅ Email Job Completed: ${job.id}`);
});

module.exports = emailWorker;