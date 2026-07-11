import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";

/**
 * MessageList — renders the scrollable list of chat messages.
 * Auto-scrolls to the bottom whenever messages update.
 *
 * @param {Object[]} messages - Array of message objects
 * @param {string}   currentUser - Logged-in username for alignment
 */
const MessageList = ({ messages, currentUser }) => {
  const bottomRef = useRef(null);

  // Auto-scroll to newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">💬</div>
          <p className="text-slate-400 text-sm">
            No messages yet. Say hello!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
      {messages.map((msg) => (
        <MessageBubble
          key={msg._id}
          message={msg}
          isOwn={msg.sender === currentUser}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
