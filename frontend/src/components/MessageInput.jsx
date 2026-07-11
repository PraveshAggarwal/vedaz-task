import { useState, useRef, useEffect, useCallback } from "react";
import socket from "../socket";

const TYPING_TIMEOUT_MS = 1500;

/**
 * MessageInput — auto-growing textarea with send button and typing indicator.
 *
 * @param {Function} onSend     - Async callback receiving the message text
 * @param {boolean}  isSending  - Disables input while a send is in-flight
 * @param {string}   username   - Current user (for typing events)
 * @param {string}   peerName   - Conversation partner (for typing events)
 */
const MessageInput = ({ onSend, isSending, username, peerName }) => {
  const [text, setText] = useState("");
  const typingTimeoutRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const emitStopTyping = useCallback(() => {
    socket.emit("stopTyping", { myName: username, peerName });
  }, [username, peerName]);

  const handleChange = (e) => {
    setText(e.target.value);

    socket.emit("typing", { myName: username, peerName });

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(emitStopTyping, TYPING_TIMEOUT_MS);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    setText("");
    clearTimeout(typingTimeoutRef.current);
    emitStopTyping();

    await onSend(trimmed);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="px-4 py-3 border-t border-slate-800 bg-slate-900 flex items-end gap-3"
    >
      <textarea
        ref={inputRef}
        id="message-input"
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Type a message… (Enter to send)"
        disabled={isSending}
        rows={1}
        className="
          flex-1 resize-none bg-slate-800 text-slate-100 placeholder-slate-500
          border border-slate-700 rounded-xl px-4 py-2.5 text-sm
          focus:outline-none focus:ring-2 focus:ring-violet-600 focus:border-transparent
          transition-all duration-200 max-h-32 overflow-y-auto
          disabled:opacity-50
        "
        onInput={(e) => {
          e.target.style.height = "auto";
          e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px`;
        }}
      />

      <button
        type="submit"
        id="send-button"
        disabled={!text.trim() || isSending}
        className="
          w-10 h-10 rounded-xl bg-violet-600 hover:bg-violet-500
          flex items-center justify-center shrink-0
          disabled:opacity-40 disabled:cursor-not-allowed
          transition-all duration-200 active:scale-95
          focus:outline-none focus:ring-2 focus:ring-violet-400
        "
        aria-label="Send message"
      >
        {isSending ? (
          <svg
            className="w-4 h-4 animate-spin text-white"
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
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-4 h-4 text-white"
          >
            <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
          </svg>
        )}
      </button>
    </form>
  );
};

export default MessageInput;
