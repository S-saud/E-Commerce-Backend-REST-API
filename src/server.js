const http = require("http");
const app = require("./app");
const { initSocket } = require("./config/socket");

// ================= REDIS SUBSCRIBER (STEP 61) =================
const startSubscriber = require("../workers/eventSubscriber");

// ================= CREATE HTTP SERVER =================
const server = http.createServer(app);

// ================= INIT SOCKET =================
const io = initSocket(server);

// ================= GLOBAL SOCKET ACCESS =================
app.set("io", io);

// ================= START REDIS PUB/SUB =================
startSubscriber();

// ================= PORT =================
const PORT = process.env.PORT || 5000;

// ================= START SERVER =================
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
process.on("SIGINT", async () => {
  console.log("🛑 Gracefully shutting down...");
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("🛑 PM2 termination signal received");
  process.exit(0);
});