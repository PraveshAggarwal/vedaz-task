const Message = require("../models/Message");
const logger  = require("../config/logger");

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
      return res
        .status(400)
        .json({ success: false, message: "roomId query param is required." });
    }

    const limitNum = Math.min(parseInt(limit, 10), 100); // cap at 100
    const pageNum  = Math.max(parseInt(page,  10), 1);
    const skip     = (pageNum - 1) * limitNum;

    // Optimisation: only run countDocuments when the client needs pagination
    // info (page > 1 or client explicitly requests it via ?count=true).
    // On page 1 (the common case) skip the extra round-trip entirely.
    const needsCount = req.query.count === "true" || pageNum > 1;

    const [messages, total] = await Promise.all([
      Message
        .find({ roomId })
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limitNum)
        .select("-__v")   // drop internal Mongoose field
        .lean(),
      needsCount
        ? Message.countDocuments({ roomId })
        : Promise.resolve(null),
    ]);

    res.status(200).json({
      success: true,
      data: messages,
      pagination: {
        total: total ?? messages.length, // null → use actual returned count
        page:  pageNum,
        limit: limitNum,
      },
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

    if (content.trim().length === 0) {
      return res.status(400).json({ success: false, message: "Message cannot be empty." });
    }

    const roomId  = getRoomId(sender, receiver);
    const message = await Message.create({ sender, receiver, roomId, content: content.trim() });

    // Emit to private room only (not global broadcast)
    io.to(roomId).emit("privateMessage", message);

    // Respond immediately — don't wait for anything else
    res.status(201).json({ success: true, data: message });
  } catch (error) {
    logger.error("sendMessage", error);
    res.status(500).json({ success: false, message: "Failed to send message." });
  }
};

module.exports = { getMessages, sendMessage, getRoomId };
