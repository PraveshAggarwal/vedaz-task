import { useState, useEffect, useCallback } from "react";
import socket from "./socket";
import { logout as apiLogout, fetchUsers, getMe } from "./api";
import LoginScreen from "./components/LoginScreen";
import UsersList from "./components/UsersList";
import ChatWindow from "./components/ChatWindow";

/**
 * App — top-level state machine:
 *
 *   1. No valid token / user  →  LoginScreen
 *   2. Token valid, no peer   →  UsersList
 *   3. Peer selected          →  ChatWindow
 *
 * Auth state is persisted in localStorage (token + user JSON).
 * Socket connects with the JWT in its auth handshake.
 */
function App() {
  // ── Auth state ────────────────────────────────────────────────────────────
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("chatUser");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [authChecked, setAuthChecked] = useState(false);

  // ── Navigation ────────────────────────────────────────────────────────────
  const [activePeer, setActivePeer] = useState(null);

  // ── Users (online + offline from DB) ─────────────────────────────────────
  const [users, setUsers] = useState([]);

  // ── Verify token on mount ─────────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem("chatToken");
    if (!token) {
      setAuthChecked(true);
      return;
    }

    // Verify token is still valid with the server
    getMe()
      .then((serverUser) => {
        setUser(serverUser);
        localStorage.setItem("chatUser", JSON.stringify(serverUser));
      })
      .catch(() => {
        // Token expired or invalid — clear and show login
        localStorage.removeItem("chatToken");
        localStorage.removeItem("chatUser");
        setUser(null);
      })
      .finally(() => setAuthChecked(true));
  }, []);

  // ── Socket lifecycle (only after auth) ───────────────────────────────────
  useEffect(() => {
    if (!user) return;

    // Fetch initial user list from REST
    fetchUsers()
      .then(setUsers)
      .catch((err) => console.error("fetchUsers error:", err.message));

    // Connect socket (JWT is attached via auth callback in socket.js)
    socket.connect();

    const onAllUsers = (updatedUsers) => setUsers(updatedUsers);

    socket.on("allUsers", onAllUsers);

    return () => {
      socket.off("allUsers", onAllUsers);
      socket.disconnect();
    };
  }, [user]);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleAuth = useCallback((loggedInUser) => {
    setUser(loggedInUser);
    setActivePeer(null);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await apiLogout(); // marks user offline on server
    } catch {
      // ignore
    }
    socket.disconnect();
    setUser(null);
    setActivePeer(null);
    setUsers([]);
  }, []);

  const handleSelectUser = useCallback((peer) => setActivePeer(peer), []);
  const handleBack = useCallback(() => setActivePeer(null), []);

  // ── Loading splash while verifying token ─────────────────────────────────
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="w-8 h-8 animate-spin text-violet-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm text-slate-500">Verifying session…</p>
        </div>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  // 1. Not authenticated
  if (!user) {
    return <LoginScreen onAuth={handleAuth} />;
  }

  // 2. Authenticated, no active conversation
  if (!activePeer) {
    return (
      <UsersList
        users={users}
        currentUser={user.username}
        onSelectUser={handleSelectUser}
        onLogout={handleLogout}
      />
    );
  }

  // 3. Active private chat
  const peerUser = users.find((u) => u.username === activePeer);
  return (
    <ChatWindow
      currentUser={user.username}
      peerName={activePeer}
      isPeerOnline={peerUser?.isOnline ?? false}
      onBack={handleBack}
    />
  );
}

export default App;
