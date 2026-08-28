const { subscriber } = require("../src/config/redis");
const { getIO } = require("../src/config/socket");

const startSubscriber = async () => {
  await subscriber.subscribe(
    "admin-events",
    async (message) => {
      const io = getIO();

      const data = JSON.parse(message);

      io.emit("admin:event", data);

      console.log(
        "📡 Admin Event Broadcast:",
        data.type
      );
    }
  );

  console.log("✅ Redis Subscriber Running");
};

module.exports = startSubscriber;