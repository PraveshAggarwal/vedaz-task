const { verifyToken } = require("../config/jwt");

/**
 * protect — Express middleware that validates the JWT on incoming requests.
 *
 * Expects: Authorization: Bearer <token>
 *
 * On success: attaches `req.user = { id, username }` and calls next().
 * On failure: responds with 401 Unauthorized.
 */
const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ success: false, message: "Access denied. No token provided." });
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    // Attach decoded user info to the request object
    req.user = { id: decoded.id, username: decoded.username };
    next();
  } catch (error) {
    const message =
      error.name === "TokenExpiredError"
        ? "Session expired. Please log in again."
        : "Invalid token. Please log in again.";

    res.status(401).json({ success: false, message });
  }
};

module.exports = { protect };
