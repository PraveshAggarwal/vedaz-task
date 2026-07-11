import axios from "axios";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

/**
 * Pre-configured Axios instance.
 * Automatically attaches the JWT from localStorage on every request.
 */
const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// ── Request interceptor: attach Bearer token ──────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("chatToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: surface error messages cleanly ──────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Something went wrong";

    // If 401 and we're not already on an auth request, token may be expired
    if (error.response?.status === 401) {
      const url = error.config?.url || "";
      if (!url.includes("/auth/")) {
        localStorage.removeItem("chatToken");
        localStorage.removeItem("chatUser");
        // Let the calling component handle the redirect
      }
    }

    return Promise.reject(new Error(message));
  }
);

// ── Auth API ──────────────────────────────────────────────────────────────────

/** Register a new account. Returns { token, user } */
export const register = async (username, password) => {
  const res = await api.post("/auth/register", { username, password });
  return res.data;
};

/** Login with existing credentials. Returns { token, user } */
export const login = async (username, password) => {
  const res = await api.post("/auth/login", { username, password });
  return res.data;
};

/** Logout — marks user offline on server, then clears local storage */
export const logout = async () => {
  try {
    await api.post("/auth/logout");
  } catch {
    // Even if the server call fails, clear the token locally
  } finally {
    localStorage.removeItem("chatToken");
    localStorage.removeItem("chatUser");
  }
};

/** Verify the stored token and return current user details */
export const getMe = async () => {
  const res = await api.get("/auth/me");
  return res.data.user;
};

// ── Chat API ──────────────────────────────────────────────────────────────────

/** Fetch all users with their online/offline status */
export const fetchUsers = async () => {
  const res = await api.get("/users");
  return res.data.data;
};

/** Fetch message history for a private room between two users */
export const fetchMessages = async (myName, peerName, limit = 50) => {
  const roomId = [myName, peerName].sort().join("__");
  const res = await api.get(`/messages?roomId=${roomId}&limit=${limit}`);
  return res.data.data;
};

/** Send a private message via REST (server broadcasts via Socket.io) */
export const postMessage = async (sender, receiver, content) => {
  const res = await api.post("/messages", { sender, receiver, content });
  return res.data.data;
};

export default api;
