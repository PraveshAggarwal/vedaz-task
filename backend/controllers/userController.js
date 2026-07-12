const User   = require("../models/User");
const logger = require("../config/logger");

/**
 * GET /api/users
 * Returns all registered users sorted by: online first, then lastSeen desc.
 * Uses the compound index { isOnline: -1, lastSeen: -1 } for fast sorting.
 * Excludes password and internal fields via projection.
 */
const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .sort({ isOnline: -1, lastSeen: -1 })
      .select("username isOnline lastSeen") // projection — fetch only what UI needs
      .lean();                               // plain JS objects, ~2× faster than Mongoose docs

    res.status(200).json({ success: true, data: users });
  } catch (error) {
    logger.error("getUsers", error);
    res.status(500).json({ success: false, message: "Failed to fetch users." });
  }
};

module.exports = { getUsers };
