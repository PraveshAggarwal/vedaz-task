const mongoose = require("mongoose");

/**
 * Message Schema — supports both private (1-on-1) messages.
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
      index: true, // Index for fast room-based queries
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
      maxlength: 1000,
    },
    delivered: {
      type: Boolean,
      default: true,
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Message", messageSchema);
