const Message = require("../models/Message");
const logger = require("../config/logger");

/**
 * Generates a deterministic private room ID from two usernames.
 * Sorting ensures "alice__bob" === "bob__alice".
 */
const getRoomId = (a, b) => [a, b].sort().join("__");

// ─── GET /api/messages?roomId=...&limit=50&page=1 ─────────────────────────────
const getMessages = async (req, res) => {
  try {
    const { roomId, limit = 50, page = 1 } = req.query;

    if (!roomId) {
      return res.status(400).json({ success: false, message: "roomId query param is required." });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [messages, total] = await Promise.all([
      Message.find({ roomId }).sort({ createdAt: 1 }).skip(skip).limit(parseInt(limit)).lean(),
      Message.countDocuments({ roomId }),
    ]);

    res.status(200).json({
      success: true,
      data: messages,
      pagination: { total, page: parseInt(page), limit: parseInt(limit) },
    });
  } catch (error) {
    logger.error("getMessages", error);
    res.status(500).json({ success: false, message: "Failed to fetch messages." });
  }
};

// ─── POST /api/messages ───────────────────────────────────────────────────────
const sendMessage = (io) => async (req, res) => {
  try {
    const { sender, receiver, content } = req.body;

    if (!sender || !receiver || !content) {
      return res.status(400).json({
        success: false,
        message: "sender, receiver, and content are required.",
      });
    }

    const roomId = getRoomId(sender, receiver);
    const message = await Message.create({ sender, receiver, roomId, content });

    // Emit only to the private room
    io.to(roomId).emit("privateMessage", message);

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    logger.error("sendMessage", error);
    res.status(500).json({ success: false, message: "Failed to send message." });
  }
};

module.exports = { getMessages, sendMessage, getRoomId };
