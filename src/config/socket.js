const { Server } = require("socket.io");

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  io.on("connection", (socket) => {
    console.log("🟢 Client Connected:", socket.id);

    // 👤 USER ROOM
    socket.on("join_user", (userId) => {
      socket.join(`user_${userId}`);
    });

    // 🛡️ ADMIN ROOM
    socket.on("join_admin", () => {
      socket.join("admin");
    });

    socket.on("disconnect", () => {
      console.log("🔴 Disconnected:", socket.id);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error("Socket not initialized");
  return io;
};

module.exports = {
  initSocket,
  getIO,
};