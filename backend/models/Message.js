const mongoose = require("mongoose");

/**
 * Message Schema — supports private (1-on-1) messages.
 * roomId is derived from sorted sender+receiver names: "alice__bob"
 */
const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      required: [true, "Sender is required"],
      trim: true,
      maxlength: 30,
    },
    receiver: {
      type: String,
      required: [true, "Receiver is required"],
      trim: true,
      maxlength: 30,
    },
    roomId: {
      type: String,
      required: [true, "Room ID is required"],
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
      maxlength: 1000,
    },
    delivered: { type: Boolean, default: true },
    read:      { type: Boolean, default: false },
  },
  { timestamps: true }
);

/**
 * Compound index { roomId, createdAt }
 *
 * WHY: Every chat history query does:
 *   Message.find({ roomId }).sort({ createdAt: 1 }).skip(n).limit(m)
 *
 * A compound index lets MongoDB satisfy BOTH the filter AND the sort
 * in a single B-tree index scan — no separate in-memory sort step.
 * countDocuments({ roomId }) also uses this index prefix.
 *
 * Without this index, MongoDB does a COLLSCAN on the entire messages
 * collection and sorts in memory — very slow once messages grow.
 */
messageSchema.index({ roomId: 1, createdAt: 1 });

module.exports = mongoose.model("Message", messageSchema);
