const User = require("../models/User");
const { signToken } = require("../config/jwt");

/**
 * Sends a standardized auth response with the JWT.
 */
const sendAuthResponse = (res, statusCode, user, token) => {
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      username: user.username,
      isOnline: user.isOnline,
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/register
// ─────────────────────────────────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }

    // Check if username already taken
    const existing = await User.findOne({ username: username.trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Username is already taken. Please choose another.",
      });
    }

    // Create user (password hashed by pre-save hook in model)
    const user = await User.create({
      username: username.trim(),
      password,
      isOnline: false,
    });

    const token = signToken({ id: user._id, username: user.username });
    sendAuthResponse(res, 201, user, token);
  } catch (error) {
    // Mongoose unique index violation
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Username is already taken.",
      });
    }
    console.error("register error:", error.message);
    res.status(500).json({ success: false, message: "Registration failed." });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/login
// ─────────────────────────────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }

    // Explicitly select password (hidden by default via `select: false`)
    const user = await User.findOne({ username: username.trim() }).select(
      "+password"
    );

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid username or password." });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid username or password." });
    }

    const token = signToken({ id: user._id, username: user.username });
    sendAuthResponse(res, 200, user, token);
  } catch (error) {
    console.error("login error:", error.message);
    res.status(500).json({ success: false, message: "Login failed." });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/logout
// Token invalidation is client-side (remove from localStorage).
// Server marks user offline so the user list updates immediately.
// ─────────────────────────────────────────────────────────────────────────────
const logout = async (req, res) => {
  try {
    await User.findOneAndUpdate(
      { username: req.user.username },
      { isOnline: false, lastSeen: new Date() }
    );

    res.status(200).json({ success: true, message: "Logged out successfully." });
  } catch (error) {
    console.error("logout error:", error.message);
    res.status(500).json({ success: false, message: "Logout failed." });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/auth/me  (verify token + return current user)
// ─────────────────────────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "username isOnline lastSeen createdAt"
    );

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("getMe error:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch user." });
  }
};

module.exports = { register, login, logout, getMe };
