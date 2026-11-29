const FIELDS = [
  { value: "title", label: "Judul" },
  { value: "last_chapter", label: "Chapter Terakhir" },
  { value: "last_updated", label: "Tanggal Update" },
];

export default function SortControls({ field, direction, onFieldChange, onDirectionChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="text-sm text-slate-400">Urutkan:</label>

      <select
        value={field}
        onChange={(e) => onFieldChange(e.target.value)}
        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg
                   text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {FIELDS.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label}
          </option>
        ))}
      </select>

      <button
        onClick={() => onDirectionChange(direction === "asc" ? "desc" : "asc")}
        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg
                   text-slate-100 hover:bg-slate-700 focus:outline-none
                   focus:ring-2 focus:ring-blue-500"
        title={direction === "asc" ? "Naik (A→Z / kecil→besar)" : "Turun (Z→A / besar→kecil)"}
      >
        {direction === "asc" ? "↑ Naik" : "↓ Turun"}
      </button>
    </div>
  );
}