const User = require("../models/User");
const { signToken } = require("../config/jwt");
const logger = require("../config/logger");

const sendAuthResponse = (res, statusCode, user, token) => {
  res.status(statusCode).json({
    success: true,
    token,
    user: { id: user._id, username: user.username, isOnline: user.isOnline },
  });
};

// ─── POST /api/auth/register ──────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }

    const existing = await User.findOne({ username: username.trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Username is already taken. Please choose another.",
      });
    }

    const user = await User.create({ username: username.trim(), password, isOnline: false });
    const token = signToken({ id: user._id, username: user.username });

    logger.success(`New user registered: "${user.username}"`);
    sendAuthResponse(res, 201, user, token);
  } catch (error) {
    // Duplicate username (MongoDB unique index violation)
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "Username is already taken." });
    }

    // Mongoose schema validation error — return the exact field message
    if (error.name === "ValidationError") {
      const message = Object.values(error.errors).map((e) => e.message).join(". ");
      logger.warn(`register validation: ${message}`);
      return res.status(400).json({ success: false, message });
    }

    logger.error("register", error);
    res.status(500).json({ 
      success: false, 
      message: "Registration failed. Check server logs.",
      errorDetails: error.message 
    });
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }

    const user = await User.findOne({ username: username.trim() }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      logger.warn(`Failed login attempt for username: "${username}"`);
      return res.status(401).json({ success: false, message: "Invalid username or password." });
    }

    const token = signToken({ id: user._id, username: user.username });
    logger.success(`User logged in: "${user.username}"`);
    sendAuthResponse(res, 200, user, token);
  } catch (error) {
    logger.error("login", error);
    res.status(500).json({ success: false, message: "Login failed." });
  }
};

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
const logout = async (req, res) => {
  try {
    await User.findOneAndUpdate(
      { username: req.user.username },
      { isOnline: false, lastSeen: new Date() }
    );
    logger.info(`User logged out: "${req.user.username}"`);
    res.status(200).json({ success: true, message: "Logged out successfully." });
  } catch (error) {
    logger.error("logout", error);
    res.status(500).json({ success: false, message: "Logout failed." });
  }
};

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("username isOnline lastSeen createdAt");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    logger.error("getMe", error);
    res.status(500).json({ success: false, message: "Failed to fetch user." });
  }
};

module.exports = { register, login, logout, getMe };
