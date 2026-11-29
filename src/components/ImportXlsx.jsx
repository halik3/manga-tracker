import { useEffect, useRef, useState } from "react";
import { importXlsx } from "../lib/api";

export default function ImportXlsx({ onClose, onImported }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape" && !uploading) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, uploading]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) {
      setError("Pilih file .xlsx dulu");
      return;
    }
    setError(null);
    setResult(null);
    setUploading(true);
    try {
      const data = await importXlsx(file);
      setResult(data);
      if (onImported) onImported(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function handleReset() {
    setFile(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-800 border border-slate-700 rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold mb-2">Import dari XLSX</h2>
        <p className="text-sm text-slate-400 mb-4">
          File harus punya kolom{" "}
          <code className="bg-slate-900 px-1 rounded">title</code> dan{" "}
          <code className="bg-slate-900 px-1 rounded">chapter</code>. Kolom{" "}
          <code className="bg-slate-900 px-1 rounded">total_chapters</code> &{" "}
          <code className="bg-slate-900 px-1 rounded">status</code> opsional.
          Judul yang sudah ada akan diperbarui, judul baru akan ditambahkan.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-slate-300 file:mr-3 file:px-3 file:py-2
                       file:rounded-lg file:border-0 file:bg-blue-600 file:text-white
                       hover:file:bg-blue-500 file:cursor-pointer"
          />

          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 text-sm p-2 rounded">
              {error}
            </div>
          )}

          {result && (
            <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-3 text-sm space-y-1">
              <p className="font-semibold text-slate-200">Hasil Import</p>
              <p className="text-slate-300">
                Total baris diproses: <strong>{result.total_rows}</strong>
              </p>
              <p className="text-green-400">
                ✅ Ditambahkan: <strong>{result.created}</strong>
              </p>
              <p className="text-blue-400">
                🔄 Diperbarui: <strong>{result.updated}</strong>
              </p>
              {result.errors?.length > 0 && (
                <div className="mt-2 pt-2 border-t border-slate-700">
                  <p className="text-red-400">
                    ⚠️ Baris bermasalah ({result.errors.length}):
                  </p>
                  <ul className="list-disc list-inside text-xs text-red-300 max-h-40 overflow-y-auto mt-1">
                    {result.errors.map((e, i) => (
                      <li key={i}>
                        Baris {e.row}: {e.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={uploading}
              className="px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-sm"
            >
              Reset
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={uploading}
                className="px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-50"
              >
                Tutup
              </button>
              <button
                type="submit"
                disabled={uploading || !file}
                className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 font-medium"
              >
                {uploading ? "Mengunggah..." : "Upload"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}