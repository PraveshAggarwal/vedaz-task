import { useState, useEffect, useCallback, useRef } from "react";
import { fetchMessages, postMessage } from "../api";
import socket from "../socket";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import TypingIndicator from "./TypingIndicator";

/**
 * ChatWindow — full private chat between currentUser and peerName.
 *
 * Lifecycle:
 *  1. Emit `joinRoom` → server adds this socket to the private room.
 *  2. Fetch history for this room via REST.
 *  3. Listen for `privateMessage` events scoped to this room.
 *  4. On unmount emit `leaveRoom`.
 *
 * @param {string}   currentUser - Logged-in username
 * @param {string}   peerName    - The user being chatted with
 * @param {boolean}  isPeerOnline - Whether peer is currently online
 * @param {Function} onBack      - Callback to go back to user list
 */
const ChatWindow = ({ currentUser, peerName, isPeerOnline, onBack }) => {
  const [messages, setMessages] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const didJoinRoom = useRef(false);

  // ── Join room + fetch history ─────────────────────────────────────────────
  useEffect(() => {
    if (didJoinRoom.current) return;
    didJoinRoom.current = true;

    // Tell the server to subscribe this socket to the private room
    socket.emit("joinRoom", { myName: currentUser, peerName });

    const loadHistory = async () => {
      try {
        const history = await fetchMessages(currentUser, peerName);
        setMessages(history);
      } catch (err) {
        console.error("Failed to load chat history:", err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadHistory();

    return () => {
      socket.emit("leaveRoom", { myName: currentUser, peerName });
      didJoinRoom.current = false;
    };
  }, [currentUser, peerName]);

  // ── Socket event listeners ────────────────────────────────────────────────
  useEffect(() => {
    const onPrivateMessage = (message) => {
      setMessages((prev) => {
        if (prev.find((m) => m._id === message._id)) return prev;
        return [...prev, message];
      });
    };

    const onTyping = (name) => {
      if (name !== currentUser) setTypingUser(name);
    };

    const onStopTyping = () => setTypingUser(null);

    const onMessageRead = (messageId) => {
      setMessages((prev) =>
        prev.map((m) => (m._id === messageId ? { ...m, read: true } : m))
      );
    };

    socket.on("privateMessage", onPrivateMessage);
    socket.on("typing", onTyping);
    socket.on("stopTyping", onStopTyping);
    socket.on("messageRead", onMessageRead);

    return () => {
      socket.off("privateMessage", onPrivateMessage);
      socket.off("typing", onTyping);
      socket.off("stopTyping", onStopTyping);
      socket.off("messageRead", onMessageRead);
    };
  }, [currentUser]);

  // ── Send message ──────────────────────────────────────────────────────────
  const handleSend = useCallback(
    async (content) => {
      setIsSending(true);
      try {
        await postMessage(currentUser, peerName, content);
      } catch (err) {
        console.error("Failed to send message:", err.message);
      } finally {
        setIsSending(false);
      }
    },
    [currentUser, peerName]
  );

  return (
    <div className="flex flex-col h-screen bg-slate-950">
      {/* ── Header ── */}
      <header className="flex items-center gap-3 px-4 py-3 bg-slate-900 border-b border-slate-800 shrink-0">
        {/* Back button */}
        <button
          id="back-button"
          onClick={onBack}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-800 text-slate-400 hover:text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-violet-600 shrink-0"
          aria-label="Back to users list"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Peer avatar */}
        <div className="relative shrink-0">
          <div className="w-9 h-9 rounded-full bg-violet-700 flex items-center justify-center text-sm font-bold text-white">
            {peerName.charAt(0).toUpperCase()}
          </div>
          {isPeerOnline && (
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-900" />
          )}
        </div>

        {/* Peer info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{peerName}</p>
          <p
            className={`text-xs ${
              isPeerOnline ? "text-emerald-400" : "text-slate-500"
            }`}
          >
            {isPeerOnline ? "● Online" : "○ Offline"}
          </p>
        </div>
      </header>

      {/* ── Messages ── */}
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <svg
              className="w-8 h-8 animate-spin text-violet-500"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            <p className="text-sm text-slate-500">Loading messages…</p>
          </div>
        </div>
      ) : (
        <MessageList messages={messages} currentUser={currentUser} />
      )}

      {/* ── Typing indicator ── */}
      <TypingIndicator typer={typingUser} />

      {/* ── Input ── */}
      <MessageInput
        onSend={handleSend}
        isSending={isSending}
        username={currentUser}
        peerName={peerName}
      />
    </div>
  );
};

export default ChatWindow;
