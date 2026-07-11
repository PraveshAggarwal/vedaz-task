/**
 * TypingIndicator — animated dots shown when someone else is typing.
 *
 * @param {string|null} typer - Username of the person typing, or null
 */
const TypingIndicator = ({ typer }) => {
  if (!typer) return null;

  return (
    <div className="px-4 pb-1 flex items-center gap-2">
      <div className="flex items-center gap-1 bg-slate-800 rounded-full px-3 py-1.5 border border-slate-700">
        <span className="text-xs text-slate-400 mr-1">{typer} is typing</span>
        <span className="flex gap-0.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </span>
      </div>
    </div>
  );
};

export default TypingIndicator;
