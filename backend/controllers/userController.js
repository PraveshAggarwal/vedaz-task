const User = require("../models/User");

/**
 * GET /api/users
 * Returns all users ever seen, sorted by: online first, then last seen.
 */
const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .sort({ isOnline: -1, lastSeen: -1 })
      .select("username isOnline lastSeen")
      .lean();

    res.status(200).json({ success: true, data: users });
  } catch (error) {
    console.error("getUsers error:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch users" });
  }
};

module.exports = { getUsers };
