/**
 * OnlineUsers — sidebar panel listing currently online users.
 *
 * @param {string[]} users       - Array of online usernames
 * @param {string}   currentUser - The logged-in user's name
 */
const OnlineUsers = ({ users, currentUser }) => {
  return (
    <aside className="w-56 bg-slate-900 border-l border-slate-800 flex flex-col">
      <div className="px-4 py-3 border-b border-slate-800">
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Online — {users.length}
        </h2>
      </div>
      <ul className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {users.map((user) => (
          <li
            key={user}
            className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-slate-800 transition-colors duration-150"
          >
            {/* Online dot */}
            <span className="relative">
              <span className="w-7 h-7 rounded-full bg-violet-700 flex items-center justify-center text-xs font-bold text-white">
                {user.charAt(0).toUpperCase()}
              </span>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-900" />
            </span>
            <span className="text-sm text-slate-300 truncate">
              {user}
              {user === currentUser && (
                <span className="ml-1 text-xs text-slate-500">(you)</span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default OnlineUsers;
