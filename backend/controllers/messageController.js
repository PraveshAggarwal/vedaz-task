const Message = require("../models/Message");

/**
 * Generates a deterministic room ID from two usernames.
 * Sorting ensures "alice__bob" === "bob__alice".
 *
 * @param {string} a
 * @param {string} b
 * @returns {string}
 */
const getRoomId = (a, b) => [a, b].sort().join("__");

/**
 * GET /api/messages?roomId=alice__bob&limit=50&page=1
 * Fetch message history for a specific private room.
 */
const getMessages = async (req, res) => {
  try {
    const { roomId, limit = 50, page = 1 } = req.query;

    if (!roomId) {
      return res
        .status(400)
        .json({ success: false, message: "roomId query param is required" });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const messages = await Message.find({ roomId })
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Message.countDocuments({ roomId });

    res.status(200).json({
      success: true,
      data: messages,
      pagination: { total, page: parseInt(page), limit: parseInt(limit) },
    });
  } catch (error) {
    console.error("getMessages error:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch messages" });
  }
};

/**
 * POST /api/messages
 * Save a private message and emit it via Socket.io to the private room.
 *
 * Body: { sender, receiver, content }
 */
const sendMessage = (io) => async (req, res) => {
  try {
    const { sender, receiver, content } = req.body;

    if (!sender || !receiver || !content) {
      return res.status(400).json({
        success: false,
        message: "sender, receiver, and content are required",
      });
    }

    const roomId = getRoomId(sender, receiver);

    const message = await Message.create({ sender, receiver, roomId, content });

    // Emit only to the specific private room
    io.to(roomId).emit("privateMessage", message);

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    console.error("sendMessage error:", error.message);
    res.status(500).json({ success: false, message: "Failed to send message" });
  }
};

module.exports = { getMessages, sendMessage, getRoomId };
