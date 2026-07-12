const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const logger = require("../config/logger");

/**
 * User Schema
 * Stores credentials (hashed password), online status, and last-seen.
 */
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [2, "Username must be at least 2 characters"],
      maxlength: [30, "Username cannot exceed 30 characters"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // Never returned in queries by default
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

// ── Hash password before saving ───────────────────────────────────────────────
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  try {
    const salt = await bcrypt.genSalt(10); // Reduced from 12 to 10 for faster hashing
    this.password = await bcrypt.hash(this.password, salt);
  } catch (err) {
    logger.error("User pre-save hook (bcrypt)", err);
    throw err; // Forward error to Mongoose → caught by controller
  }
});

// ── Instance method: compare plain password with hash ─────────────────────────
userSchema.methods.comparePassword = async function (plainPassword) {
  try {
    return await bcrypt.compare(plainPassword, this.password);
  } catch (err) {
    logger.error("comparePassword", err);
    return false;
  }
};

module.exports = mongoose.model("User", userSchema);
