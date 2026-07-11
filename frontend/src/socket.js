import { io } from "socket.io-client";

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

/**
 * Singleton Socket.io client.
 *
 * autoConnect: false — we connect manually AFTER login so the token is ready.
 * auth.token is read lazily at connection time from localStorage.
 */
const socket = io(BACKEND_URL, {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  // Provide the JWT from localStorage when (re)connecting
  auth: (cb) => {
    cb({ token: localStorage.getItem("chatToken") });
  },
});

// ── Dev-mode debug listeners ──────────────────────────────────────────────────
if (import.meta.env.DEV) {
  socket.on("connect", () =>
    console.log("🔌 Socket connected:", socket.id)
  );
  socket.on("disconnect", (reason) =>
    console.log("🔌 Socket disconnected:", reason)
  );
  socket.on("connect_error", (err) =>
    console.error("❌ Socket error:", err.message)
  );
}

export default socket;
