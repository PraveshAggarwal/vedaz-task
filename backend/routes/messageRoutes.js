const express = require("express");
const { getMessages, sendMessage } = require("../controllers/messageController");
const { protect } = require("../middleware/authMiddleware");

/**
 * Factory that accepts the Socket.io `io` instance.
 * All routes are protected — valid JWT required.
 */
const createMessageRouter = (io) => {
  const router = express.Router();

  // GET  /api/messages?roomId=...  — fetch history (protected)
  router.get("/", protect, getMessages);

  // POST /api/messages             — send message (protected)
  router.post("/", protect, sendMessage(io));

  return router;
};

module.exports = createMessageRouter;
