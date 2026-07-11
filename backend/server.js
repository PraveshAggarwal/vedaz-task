require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const connectDB = require("./config/db");
const logger = require("./config/logger");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const createMessageRouter = require("./routes/messageRoutes");
const initSocket = require("./socket/index");

// ─── App setup ────────────────────────────────────────────────────────────────
const app = express();
const httpServer = http.createServer(app);

// ─── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:5173",
  "http://localhost:5173",
];

// ─── Socket.io ────────────────────────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: { origin: allowedOrigins, methods: ["GET", "POST"] },
});

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: allowedOrigins, methods: ["GET", "POST", "OPTIONS"] }));
app.use(express.json());

// HTTP request logger (dev only)
if (process.env.NODE_ENV !== "production") {
  app.use((req, _res, next) => {
    logger.http(req.method, req.originalUrl, "→");
    next();
  });
}

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/auth",     authRoutes);
app.use("/api/users",    userRoutes);
app.use("/api/messages", createMessageRouter(io));

// Health check
app.get("/health", (_req, res) => {
  res.json({ success: true, message: "Server is running" });
});

// 404 handler
app.use((req, res) => {
  logger.warn(`404 — Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ success: false, message: "Route not found" });
});

// ─── Global error handler ─────────────────────────────────────────────────────
// Catches any error passed via next(err) from route handlers
app.use((err, req, res, _next) => {
  logger.error(`Unhandled [${req.method} ${req.originalUrl}]`, err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

// ─── Uncaught exception / promise rejection guards ────────────────────────────
process.on("uncaughtException", (err) => {
  logger.error("UncaughtException", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  logger.error("UnhandledRejection", reason instanceof Error ? reason : new Error(String(reason)));
});

// ─── Socket events ────────────────────────────────────────────────────────────
initSocket(io);

// ─── Start server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  httpServer.listen(PORT, () => {
    logger.success(`Server running on http://localhost:${PORT}`);
  });
});
