const winston = require("winston");
const path = require("path");

// ================= LOG FORMAT =================
const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.printf(
    ({ timestamp, level, message }) => {
      return `${timestamp} [${level.toUpperCase()}] ${message}`;
    }
  )
);

// ================= LOGGER =================
const logger = winston.createLogger({
  level: "info",
  format: logFormat,
  transports: [
    // console logs
    new winston.transports.Console(),

    // error logs file
    new winston.transports.File({
      filename: path.join("logs", "error.log"),
      level: "error",
    }),

    // all logs file
    new winston.transports.File({
      filename: path.join("logs", "combined.log"),
    }),
  ],
});

module.exports = logger;