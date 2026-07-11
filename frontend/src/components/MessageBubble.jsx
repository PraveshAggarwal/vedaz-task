/**
 * MessageBubble — renders a single chat message.
 * Own messages appear on the right; others on the left.
 *
 * @param {Object}  message  - Message document from MongoDB
 * @param {boolean} isOwn    - True if this message belongs to the current user
 */
const MessageBubble = ({ message, isOwn }) => {
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={`flex items-end gap-2 ${isOwn ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
          isOwn ? "bg-violet-600 text-white" : "bg-slate-700 text-slate-200"
        }`}
      >
        {message.sender.charAt(0).toUpperCase()}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[70%] ${isOwn ? "items-end" : "items-start"} flex flex-col`}
      >
        {/* Sender name (only for others) */}
        {!isOwn && (
          <span className="text-xs text-slate-400 mb-1 ml-1">
            {message.sender}
          </span>
        )}

        <div
          className={`px-4 py-2 rounded-2xl text-sm leading-relaxed wrap-break-word shadow-sm ${
            isOwn
              ? "bg-violet-600 text-white rounded-br-sm"
              : "bg-slate-800 text-slate-100 rounded-bl-sm border border-slate-700"
          }`}
        >
          {message.content}
        </div>

        {/* Timestamp + read status */}
        <div
          className={`flex items-center gap-1 mt-1 ${isOwn ? "flex-row-reverse" : "flex-row"}`}
        >
          <span className="text-xs text-slate-500">{time}</span>
          {isOwn && (
            <span
              className={`text-xs ${message.read ? "text-violet-400" : "text-slate-500"}`}
              title={message.read ? "Read" : "Delivered"}
            >
              {message.read ? "✓✓" : "✓"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
