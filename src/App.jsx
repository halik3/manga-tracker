import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createManga,
  deleteManga,
  getManga,
  updateManga,
} from "./lib/api";
import MangaTable from "./components/MangaTable";
import MangaForm from "./components/MangaForm";
import DeleteConfirm from "./components/DeleteConfirm";
import ImportXlsx from "./components/ImportXlsx";
import SearchBar from "./components/SearchBar";
import SortControls from "./components/SortControls";
import ScrollToTopButton from "./components/ScrollToTopButton";
import ShortcutHelp from "./components/ShortcutHelp";

function App() {
  const [manga, setManga] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState("title");
  const [sortDirection, setSortDirection] = useState("asc");

  const [formState, setFormState] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const searchRef = useRef(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getManga();
      setManga(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    function onKey(e) {
      const target = e.target;
      const tag = target.tagName;
      const isTyping =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }

      if (!isTyping && e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }

      if (e.key === "Escape" && target === searchRef.current) {
        if (search) {
          e.preventDefault();
          setSearch("");
        } else {
          searchRef.current.blur();
        }
        return;
      }

      
      if (isTyping) return;

      
      if (formState || deleting || importOpen || helpOpen) return;

      
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const k = e.key.toLowerCase();

      if (k === "n") {
        e.preventDefault();
        setFormState({ mode: "create" });
      } else if (k === "i") {
        e.preventDefault();
        setImportOpen(true);
      } else if (k === "t") {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (e.key === "?") {
        e.preventDefault();
        setHelpOpen(true);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [search, formState, deleting, importOpen, helpOpen]);

  const visibleManga = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? manga.filter((m) => m.title.toLowerCase().includes(q))
      : manga;

    const sorted = [...filtered].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === "last_updated") {
        valA = valA ? new Date(valA).getTime() : 0;
        valB = valB ? new Date(valB).getTime() : 0;
      } else if (sortField === "title") {
        valA = (valA || "").toLowerCase();
        valB = (valB || "").toLowerCase();
      } else {
        valA = valA ?? 0;
        valB = valB ?? 0;
      }

      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [manga, search, sortField, sortDirection]);

  async function handleFormSave(payload) {
    if (formState.mode === "create") {
      await createManga(payload);
    } else {
      await updateManga(formState.manga.id, payload);
    }
    setFormState(null);
    await reload();
  }

  async function handleDeleteConfirm() {
    await deleteManga(deleting.id);
    setDeleting(null);
    await reload();
  }

  async function handleImported() {
    await reload();
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <header className="border-b border-slate-700 bg-slate-800/50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold">Manga Tracker</h1>
            <p className="text-sm text-slate-400">
              Catatan chapter terakhir yang sudah kamu baca
            </p>
          </div>
          <div className="flex gap-2 items-center">
            <button
              onClick={() => setHelpOpen(true)}
              className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 hover:text-slate-100 font-bold flex items-center justify-center"
              title="Keyboard shortcuts (tekan ?)"
              aria-label="Buka daftar keyboard shortcut"
            >
              ?
            </button>
            <button
              onClick={() => setImportOpen(true)}
              className="px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-sm font-medium whitespace-nowrap"
            >
              Import XLSX
            </button>
            <button
              onClick={() => setFormState({ mode: "create" })}
              className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium whitespace-nowrap"
            >
              + Tambah Manga
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        <div
          className="sticky top-0 z-30 -mx-4 px-4 py-3 mb-4
                        bg-slate-900/95 backdrop-blur
                        border-b border-slate-800"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <SearchBar
                value={search}
                onChange={setSearch}
                inputRef={searchRef}
              />
            </div>
            <SortControls
              field={sortField}
              direction={sortDirection}
              onFieldChange={setSortField}
              onDirectionChange={setSortDirection}
            />
          </div>
        </div>

        <div className="space-y-4">
          {loading && <p className="text-slate-400">Memuat data...</p>}

          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 p-4 rounded">
              <p className="font-semibold">Gagal memuat data</p>
              <p className="text-sm">{error}</p>
              <p className="text-xs mt-2">
                Pastikan backend (uvicorn) sedang berjalan di
                http://127.0.0.1:8000
              </p>
            </div>
          )}

          {!loading && !error && (
            <>
              <p className="text-xs text-slate-500">
                Menampilkan {visibleManga.length} dari {manga.length} manga
              </p>
              <MangaTable
                manga={visibleManga}
                onEdit={(m) => setFormState({ mode: "edit", manga: m })}
                onDelete={setDeleting}
              />
            </>
          )}
        </div>
      </main>

      <ScrollToTopButton />

      {formState && (
        <MangaForm
          manga={formState.mode === "edit" ? formState.manga : null}
          onSave={handleFormSave}
          onCancel={() => setFormState(null)}
        />
      )}

      {deleting && (
        <DeleteConfirm
          manga={deleting}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleting(null)}
        />
      )}

      {importOpen && (
        <ImportXlsx
          onClose={() => setImportOpen(false)}
          onImported={handleImported}
        />
      )}

      {helpOpen && <ShortcutHelp onClose={() => setHelpOpen(false)} />}
    </div>
  );
}

export default App;