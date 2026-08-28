const sendEmail = require("../utils/mailer");

const sendOrderEmail = async (userEmail, order) => {
  await sendEmail({
    to: userEmail,
    subject: "Order Confirmation 🚀",
    text: `Your order #${order.id} has been placed successfully.`,
  });
};

module.exports = {
  sendOrderEmail,
};