const mongoose = require("mongoose");
const logger   = require("./logger");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // ── Connection pool ──────────────────────────────────────────────────
      // Default is 5 — increase for concurrent API requests under load.
      maxPoolSize: 10,

      // ── Timeouts ─────────────────────────────────────────────────────────
      // How long to wait for a connection from the pool (ms).
      waitQueueTimeoutMS: 5000,

      // How long a single operation can run before timing out (ms).
      serverSelectionTimeoutMS: 5000,

      // How long to wait for a socket to connect (ms).
      socketTimeoutMS: 45000,

      // ── Compression ──────────────────────────────────────────────────────
      // Reduces bytes on the wire between app server and Atlas.
      compressors: ["zlib"],
    });

    logger.success(`MongoDB connected: ${conn.connection.host}`);

    // Log if the connection drops so we know quickly in production
    mongoose.connection.on("disconnected", () =>
      logger.warn("MongoDB disconnected — retrying...")
    );
    mongoose.connection.on("reconnected", () =>
      logger.success("MongoDB reconnected")
    );
  } catch (error) {
    logger.error("MongoDB connection failed", error);
    process.exit(1);
  }
};

module.exports = connectDB;
