const { Pool } = require("pg");
require("dotenv").config();

const pool = process.env.DATABASE_URL
  ? new Pool({ 
      connectionString: process.env.DATABASE_URL,
      ssl: false // Local DB ke liye SSL off rakho
    })
  : new Pool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: process.env.DB_PORT || 50000,
      user: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "Gotohell$321$",
      database: process.env.DB_NAME || "ecommerce",
      ssl: false
    });

pool.connect((err, client, release) => {
  if (err) {
    console.error("❌ PostgreSQL Connection Failed:", err.message);
  } else {
    console.log("✅ Connected to PostgreSQL Server Successfully");
    release();
  }
});

pool.on("error", (err) => {
  console.error("❌ PostgreSQL unexpected client error:", err);
});

module.exports = pool;