import { useEffect, useRef, useState } from "react";

export default function MangaForm({ manga = null, onSave, onCancel }) {
  const isCreate = !manga;
  const formRef = useRef(null);

  const [title, setTitle] = useState(manga?.title ?? "");
  const [lastChapter, setLastChapter] = useState(
    manga ? String(manga.last_chapter) : ""
  );
  const [totalChapters, setTotalChapters] = useState(
    manga?.total_chapters == null ? "" : String(manga.total_chapters)
  );
  const [status, setStatus] = useState(manga?.status ?? "ongoing");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape" && !saving) {
        onCancel();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !saving) {
        e.preventDefault();
        formRef.current?.requestSubmit();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel, saving]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Judul tidak boleh kosong");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        title: trimmedTitle,
        last_chapter: Number(lastChapter),
        total_chapters: totalChapters === "" ? null : Number(totalChapters),
        status,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onCancel}
    >
      <div
        className="bg-slate-800 border border-slate-700 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold mb-4">
          {isCreate ? "Tambah Manga" : "Edit Manga"}
        </h2>

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Judul</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Chapter Terakhir
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={lastChapter}
                onChange={(e) => setLastChapter(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Total Chapter
              </label>
              <input
                type="number"
                min="0"
                value={totalChapters}
                onChange={(e) => setTotalChapters(e.target.value)}
                placeholder="(opsional)"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ongoing">ongoing</option>
              <option value="completed">completed</option>
            </select>
          </div>

          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 text-sm p-2 rounded">
              {error}
            </div>
          )}

          <div className="flex justify-between items-center gap-2 pt-2">
            <p className="text-xs text-slate-500">
              <kbd className="px-1 py-0.5 bg-slate-900 border border-slate-700 rounded text-[10px] font-mono">
                Ctrl
              </kbd>
              {" + "}
              <kbd className="px-1 py-0.5 bg-slate-900 border border-slate-700 rounded text-[10px] font-mono">
                Enter
              </kbd>{" "}
              untuk simpan
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onCancel}
                disabled={saving}
                className="px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 font-medium"
              >
                {saving ? "Menyimpan..." : isCreate ? "Tambah" : "Simpan"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}