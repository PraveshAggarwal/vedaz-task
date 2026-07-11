const User = require("../models/User");
const { verifyToken } = require("../config/jwt");
const { getRoomId } = require("../controllers/messageController");

/**
 * Socket.io event handler with JWT authentication.
 *
 * Connection middleware:
 *   Client must pass: socket = io(URL, { auth: { token: "<jwt>" } })
 *   If token is missing or invalid → connection is rejected.
 *
 * On connect  → mark user online in DB, broadcast user list.
 * On disconnect → mark user offline in DB, update lastSeen, broadcast.
 */

// Runtime map: socketId → username
const socketUserMap = new Map();

/**
 * Fetch and broadcast the full user list from MongoDB.
 */
const broadcastUsers = async (io) => {
  try {
    const users = await User.find()
      .sort({ isOnline: -1, lastSeen: -1 })
      .select("username isOnline lastSeen")
      .lean();

    io.emit("allUsers", users);
  } catch (err) {
    console.error("broadcastUsers error:", err.message);
  }
};

const initSocket = (io) => {
  // ── JWT authentication middleware for every socket connection ───────────────
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication error: No token provided."));
    }

    try {
      const decoded = verifyToken(token);
      socket.user = decoded; // Attach user info to the socket
      next();
    } catch {
      next(new Error("Authentication error: Invalid or expired token."));
    }
  });

  io.on("connection", async (socket) => {
    const { username, id: userId } = socket.user;

    socketUserMap.set(socket.id, username);
    console.log(`🟢 ${username} connected (${socket.id})`);

    // Mark online in DB
    try {
      await User.findByIdAndUpdate(userId, {
        isOnline: true,
        lastSeen: new Date(),
      });
    } catch (err) {
      console.error("DB connect update error:", err.message);
    }

    await broadcastUsers(io);

    // ── Join a private room ─────────────────────────────────────────────────
    socket.on("joinRoom", ({ myName, peerName }) => {
      const roomId = getRoomId(myName, peerName);
      socket.join(roomId);
      console.log(`📬 ${myName} joined room "${roomId}"`);
    });

    // ── Leave a private room ────────────────────────────────────────────────
    socket.on("leaveRoom", ({ myName, peerName }) => {
      const roomId = getRoomId(myName, peerName);
      socket.leave(roomId);
      console.log(`📭 ${myName} left room "${roomId}"`);
    });

    // ── Typing indicator ────────────────────────────────────────────────────
    socket.on("typing", ({ myName, peerName }) => {
      const roomId = getRoomId(myName, peerName);
      socket.to(roomId).emit("typing", myName);
    });

    socket.on("stopTyping", ({ myName, peerName }) => {
      const roomId = getRoomId(myName, peerName);
      socket.to(roomId).emit("stopTyping");
    });

    // ── Message read receipt ────────────────────────────────────────────────
    socket.on("messageRead", ({ messageId, myName, peerName }) => {
      const roomId = getRoomId(myName, peerName);
      socket.to(roomId).emit("messageRead", messageId);
    });

    // ── Disconnect ──────────────────────────────────────────────────────────
    socket.on("disconnect", async () => {
      socketUserMap.delete(socket.id);

      // Only mark offline if no other socket for this user is active
      const stillOnline = [...socketUserMap.values()].includes(username);

      if (!stillOnline) {
        try {
          await User.findByIdAndUpdate(userId, {
            isOnline: false,
            lastSeen: new Date(),
          });
        } catch (err) {
          console.error("DB disconnect update error:", err.message);
        }

        await broadcastUsers(io);
        console.log(`🔴 ${username} is now offline (${socket.id})`);
      }
    });
  });
};

module.exports = initSocket;
