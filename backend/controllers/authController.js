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

const bcrypt = require("bcryptjs");

// ─── POST /api/auth/register ──────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Username and password are required.",
        });
    }

    // OPTIMISATION: Removed `findOne` check. The database has a unique index on username.
    // If it exists, Mongo will throw error.code === 11000 and we catch it below.
    // This saves 1 entire database round-trip over the network!
    const user = await User.create({
      username: username.trim(),
      password,
      isOnline: false,
    });
    const token = signToken({ id: user._id, username: user.username });

    logger.success(`New user registered: "${user.username}"`);
    sendAuthResponse(res, 201, user, token);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: "Username is already taken." });
    }
    if (error.name === "ValidationError") {
      const message = Object.values(error.errors)
        .map((e) => e.message)
        .join(". ");
      return res.status(400).json({ success: false, message });
    }
    logger.error("register", error);
    res.status(500).json({ success: false, message: "Registration failed." });
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Username and password are required.",
        });
    }

    // OPTIMISATION: Use .lean() for faster memory allocation (skips Mongoose hydration)
    const user = await User.findOne({ username: username.trim() })
      .select("+password")
      .lean();

    // Because we used .lean(), we do bcrypt manually instead of the instance method
    if (!user || !(await bcrypt.compare(password, user.password))) {
      logger.warn(`Failed login attempt for username: "${username}"`);
      return res
        .status(401)
        .json({ success: false, message: "Invalid username or password." });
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
    // OPTIMISATION: Fire-and-forget. We don't 'await' the database update.
    // The user gets an instant 200 OK response while the DB updates in the background.
    User.findOneAndUpdate(
      { username: req.user.username },
      { isOnline: false, lastSeen: new Date() },
    ).catch((err) => logger.error("logout DB update", err));

    logger.info(`User logged out: "${req.user.username}"`);
    res
      .status(200)
      .json({ success: true, message: "Logged out successfully." });
  } catch (error) {
    logger.error("logout", error);
    res.status(500).json({ success: false, message: "Logout failed." });
  }
};

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "username isOnline lastSeen createdAt",
    );
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    logger.error("getMe", error);
    res.status(500).json({ success: false, message: "Failed to fetch user." });
  }
};

module.exports = { register, login, logout, getMe };
