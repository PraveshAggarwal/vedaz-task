/**
 * UsersList — shown after login.
 * Displays ALL users (online first, then offline) from the database.
 * Clicking a user opens their private chat.
 *
 * @param {Object[]} users       - Array of { username, isOnline, lastSeen }
 * @param {string}   currentUser - The logged-in username
 * @param {Function} onSelectUser
 * @param {Function} onLogout
 */
const UsersList = ({ users, currentUser, onSelectUser, onLogout }) => {
  // Exclude self
  const peers = users.filter((u) => u.username !== currentUser);
  const onlineCount = peers.filter((u) => u.isOnline).length;

  /**
   * Format lastSeen timestamp into a human-readable string.
   */
  const formatLastSeen = (lastSeen) => {
    if (!lastSeen) return "Never";
    const diff = Date.now() - new Date(lastSeen).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">

      {/* ── Header ── */}
      <header className="flex items-center justify-between px-6 py-4 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-900/50">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white">
              <path fillRule="evenodd" d="M4.848 2.771A49.144 49.144 0 0112 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 01-3.476.383.39.39 0 00-.297.17l-2.755 4.133a.75.75 0 01-1.248 0l-2.755-4.133a.39.39 0 00-.297-.17 48.9 48.9 0 01-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h1 className="text-base font-semibold text-white">Chat App</h1>
            <p className="text-xs text-slate-400">
              <span className="text-violet-400 font-medium">{currentUser}</span>
              {" · "}
              <span className="text-emerald-400">{onlineCount} online</span>
            </p>
          </div>
        </div>

        <button
          id="logout-btn"
          onClick={onLogout}
          title="Logout"
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-red-500 hover:bg-red-500/10 text-slate-400 hover:text-red-400 text-xs transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Logout
        </button>
      </header>

      {/* ── Content ── */}
      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-8">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white mb-1">People</h2>
          <p className="text-sm text-slate-400">
            {peers.length === 0
              ? "No other users have registered yet."
              : `${peers.length} user${peers.length !== 1 ? "s" : ""} — click to start a private chat`}
          </p>
        </div>

        <ul className="space-y-2">
          {peers.map((peer) => (
            <li key={peer.username}>
              <button
                id={`user-${peer.username}`}
                onClick={() => onSelectUser(peer.username)}
                className="w-full flex items-center gap-4 px-4 py-3.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-violet-600/50 rounded-2xl transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-violet-600"
              >
                {/* Avatar + online dot */}
                <div className="relative shrink-0">
                  <div className="w-11 h-11 rounded-full bg-violet-700 flex items-center justify-center text-base font-bold text-white group-hover:bg-violet-600 transition-colors duration-200">
                    {peer.username.charAt(0).toUpperCase()}
                  </div>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-900 ${
                      peer.isOnline ? "bg-emerald-400" : "bg-slate-600"
                    }`}
                  />
                </div>

                {/* Name + status */}
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {peer.username}
                  </p>
                  {peer.isOnline ? (
                    <p className="text-xs text-emerald-400">● Online</p>
                  ) : (
                    <p className="text-xs text-slate-500">
                      ○ Last seen {formatLastSeen(peer.lastSeen)}
                    </p>
                  )}
                </div>

                {/* Arrow */}
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-slate-600 group-hover:text-violet-400 transition-colors duration-200 shrink-0">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </li>
          ))}
        </ul>

        {/* Empty state */}
        {peers.length === 0 && (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">👥</div>
            <p className="text-slate-500 text-sm">
              No one has registered yet. Share the app so others can join!
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default UsersList;
