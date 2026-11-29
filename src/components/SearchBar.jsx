export default function SearchBar({ value, onChange, inputRef }) {
  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Cari judul manga..."
        className="w-full px-3 py-2 pl-9 pr-10 bg-slate-800 border border-slate-700 rounded-lg
                   text-slate-100 placeholder-slate-500
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <span className="absolute left-3 top-2.5 text-slate-500">🔍</span>

      {!value && (
        <kbd
          className="absolute right-2 top-1.5 px-1.5 py-0.5 text-xs font-mono
                     bg-slate-900 border border-slate-700 rounded text-slate-500
                     pointer-events-none"
          aria-hidden="true"
        >
          /
        </kbd>
      )}
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-2 top-1.5 px-2 py-0.5 text-slate-400
                     hover:text-slate-100 text-sm"
          aria-label="Hapus pencarian"
          title="Hapus (Esc)"
        >
          ✕
        </button>
      )}
    </div>
  );
}