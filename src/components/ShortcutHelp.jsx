import { useEffect } from "react";

const SHORTCUTS = [
  { keys: ["Ctrl", "K"], desc: "Fokus ke kotak pencarian" },
  { keys: ["/"], desc: "Fokus ke kotak pencarian" },
  { keys: ["N"], desc: "Tambah manga baru" },
  { keys: ["I"], desc: "Buka dialog import XLSX" },
  { keys: ["T"], desc: "Kembali ke atas halaman" },
  { keys: ["?"], desc: "Tampilkan daftar shortcut ini" },
  { keys: ["Ctrl", "Enter"], desc: "Simpan form (di dalam dialog)" },
  { keys: ["Esc"], desc: "Tutup dialog / kosongkan pencarian" },
];

export default function ShortcutHelp({ onClose }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape" || e.key === "?") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-800 border border-slate-700 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold mb-4">Keyboard Shortcuts</h2>

        <ul className="space-y-2">
          {SHORTCUTS.map((s, i) => (
            <li
              key={i}
              className="flex justify-between items-center gap-3 text-sm"
            >
              <span className="text-slate-300">{s.desc}</span>
              <span className="flex gap-1 shrink-0">
                {s.keys.map((k, j) => (
                  <kbd
                    key={j}
                    className="px-1.5 py-0.5 bg-slate-900 border border-slate-700 rounded text-xs text-slate-200 font-mono"
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>

        <p className="text-xs text-slate-500 mt-4">
          Shortcut tidak aktif saat kamu sedang mengetik di kolom input atau saat
          dialog terbuka.
        </p>

        <div className="flex justify-end pt-4">
          <button
            onClick={onClose}
            className="px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}