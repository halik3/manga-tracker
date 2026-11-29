export default function MangaTable({ manga, onEdit, onDelete }) {
  if (!manga || manga.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-slate-700 rounded-lg">
        <p className="text-slate-400 mb-1">Tidak ada manga untuk ditampilkan.</p>
        <p className="text-xs text-slate-500">
          Coba ubah kata kunci pencarian, atau tambah lewat tombol
          <strong className="text-slate-300"> + Tambah Manga</strong> /
          <strong className="text-slate-300"> Import XLSX</strong>.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-700">
      <table className="min-w-full text-sm text-left text-slate-200">
        <thead className="bg-slate-800 text-xs uppercase text-slate-300">
          <tr>
            <th className="px-4 py-3">Judul</th>
            <th className="px-4 py-3">Chapter</th>
            <th className="px-4 py-3 hidden md:table-cell">Total</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 hidden md:table-cell">Terakhir Update</th>
            <th className="px-4 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {manga.map((m) => (
            <tr key={m.id} className="border-t border-slate-700 hover:bg-slate-800/50">
              <td className="px-4 py-3 font-medium">
                <div
                  className="max-w-[160px] sm:max-w-[280px] md:max-w-[360px] truncate"
                  title={m.title}
                >
                  {m.title}
                </div>
              </td>
              <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                {m.last_chapter}
              </td>
              <td className="px-4 py-3 hidden md:table-cell tabular-nums">
                {m.total_chapters ?? "-"}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`px-2 py-0.5 rounded text-xs whitespace-nowrap ${
                    m.status === "completed"
                      ? "bg-green-900/50 text-green-300"
                      : "bg-blue-900/50 text-blue-300"
                  }`}
                >
                  {m.status}
                </span>
              </td>
              <td className="px-4 py-3 text-slate-400 hidden md:table-cell whitespace-nowrap">
                {new Date(m.last_updated).toLocaleDateString("id-ID", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </td>
              <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                <button
                  onClick={() => onEdit(m)}
                  className="px-2 py-1 rounded bg-blue-700 hover:bg-blue-600 text-xs"
                  title="Edit manga"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(m)}
                  className="px-2 py-1 rounded bg-red-700 hover:bg-red-600 text-xs"
                  title="Hapus manga"
                >
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}