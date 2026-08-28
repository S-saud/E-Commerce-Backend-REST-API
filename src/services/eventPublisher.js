const { publisher } = require("../config/redis");

const publishEvent = async (channel, payload) => {
  await publisher.publish(
    channel,
    JSON.stringify(payload)
  );
};

module.exports = {
  publishEvent,
};