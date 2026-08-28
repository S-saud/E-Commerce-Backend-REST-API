const { getIO } = require("../config/socket");

// ================= ORDER CREATED =================
const emitOrderUpdate = (order) => {
  const io = getIO();

  // 🛡️ ADMIN STREAM (all new orders)
  io.to("admin").emit("order:new", {
    type: "ORDER_CREATED",
    order,
  });

  // 👤 USER STREAM
  io.to(`user_${order.user_id || order.userId}`).emit("order:update", {
    type: "ORDER_UPDATE",
    message: "Order placed successfully 🚀",
    order,
  });
};

// ================= ORDER STATUS UPDATE =================
const emitOrderStatus = (userId, orderData) => {
  const io = getIO();

  // 👤 USER
  io.to(`user_${userId}`).emit("order:status", {
    type: "STATUS_UPDATE",
    ...orderData,
  });

  // 🛡️ ADMIN
  io.to("admin").emit("admin:order:status", {
    type: "ADMIN_STATUS_UPDATE",
    ...orderData,
  });
};

module.exports = {
  emitOrderUpdate,
  emitOrderStatus,
};