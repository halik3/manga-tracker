# 📚 Manga Chapter Tracker

Aplikasi pribadi untuk mencatat chapter terakhir manga yang sudah dibaca.
Import massal dari XLSX, pencarian, sorting, edit, dan hapus.

> 🔒 **Aplikasi live diproteksi** (Vercel Authentication) karena berisi data bacaan pribadi.

---

## Tech Stack

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=flat-square)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white&style=flat-square)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white&style=flat-square)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-D71F00?style=flat-square)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white&style=flat-square)
![Vercel](https://img.shields.io/badge/Vercel-Hobby-000000?logo=vercel&logoColor=white&style=flat-square)

React 19 + Vite 7 + Tailwind 4 (JS) · FastAPI + SQLAlchemy 2 + Pydantic v2 ·
PostgreSQL (Neon) · Vercel Serverless (Mangum adapter).

---

## Masalah

Saya punya **337 manga** di file Excel. Aplikasi manga tracker di pasaran
tidak mendukung import XLSX dan tidak fleksibel dengan format chapter yang
berantakan (desimal, "END", range). Yang saya butuhkan: aplikasi pribadi
single-user, bisa import file Excel langsung, dan bisa diakses dari mana saja.

---

## Fitur

- 📋 Tabel manga: judul, chapter terakhir, total (opsional), status, tanggal update
- 🔍 Search real-time berdasarkan judul
- ↕️ Sort: judul / chapter / tanggal update
- ✏️ Edit · 🗑️ Delete (dengan konfirmasi) · ➕ Tambah manual
- 📥 Import XLSX dengan parser toleran + upsert
- ⌨️ Shortcut: `/` atau `Ctrl+K` (search), `N`, `I`, `T`, `?`, `Esc`
- 📱 Responsif desktop & mobile
- 🔒 Proteksi akses via Vercel Authentication

---

## Keputusan Teknis

**FastAPI, bukan Node/Express** — validasi otomatis Pydantic + Swagger gratis di
`/api/docs`. `openpyxl` di Python lebih matang untuk parsing Excel.

**Vercel Serverless, bukan VPS** — gratis, satu repo = frontend statis +
backend function, auto-redeploy via Git. Trade-off: cold start ~1–2 detik
setelah idle, max 60 detik per function (cukup untuk 337 baris).

**Neon, bukan Supabase** — fokus murni PostgreSQL, tanpa opinion auth/storage.
Scale-to-zero menghemat free tier.

**Vercel Authentication, bukan custom auth** — aplikasi single-user, tidak perlu
bangun sistem login sendiri. Proteksi di layer infrastruktur, **API endpoints
ikut terlindungi** (bukan hanya HTML). JWT di frontend akan bocor lewat DevTools
karena token tersimpan di bundle JS.

---

## Tantangan yang Diselesaikan

### 1. Format chapter berantakan

| Isi sel | Hasil |
|---------|-------|
| `150`, `150.0`, `"150"` | 150 |
| `112.5`, `72.5` | desimal (perlu `DOUBLE PRECISION`) |
| `"Chapter 150"`, `"Ch. 150"` | 150 |
| `"252 (END)"`, `"200 (END)"` | 252, 200 |
| `"201 (END S1)"`, `"47 Season 1 End"` | 201, 47 |
| `"59-60"`, `"5, 59"` | 60, 59 (ambil max) |
| `"END"`, `"S1 END"` | ❌ tidak bisa — perlu manual |

Solusi: regex dua tahap — buang penanda musim (`S1`, `Season 1`) **dulu**
supaya `S1 END` tidak terbaca sebagai angka 1, lalu ekstrak semua angka dan
ambil **yang terbesar** (menangani range & multi-value). Kolom DB dimigrasi:

```sql
ALTER TABLE manga
ALTER COLUMN last_chapter TYPE DOUBLE PRECISION
USING last_chapter::double precision;
```

### 2. Duplikat judul → IntegrityError

Sesi SQLAlchemy `autoflush=False` membuat query `SELECT` **tidak melihat**
baris yang baru di-`db.add()` di iterasi sebelumnya. Judul duplikat di file
dianggap "baru" dua kali → dua INSERT → UNIQUE constraint gagal.

Solusi: pre-load semua manga ke dict sekali, update dict saat ada add baru:

```python
manga_by_title = {m.title: m for m in db.query(Manga).all()}
for row in rows:
    existing = manga_by_title.get(title)
    if existing:
        existing.last_chapter = data["last_chapter"]
    else:
        new = Manga(**data)
        db.add(new)
        manga_by_title[title] = new   # daftarkan agar iterasi berikutnya menemukan
```

Bonus: 337 query → 1 query.

### 3. Header fleksibel, kolom opsional

File asli hanya punya `title` + `chapter`. Untuk mendukung variasi, parser
menerima alias: `judul`/`title`, `chapter`/`last_chapter`/`ch`, dll.

**Perilaku saat update:** kolom yang **tidak ada di file tidak disentuh**.
Manga `Naruto` yang di DB `status="completed"` tidak akan berubah jadi
`ongoing` hanya karena file import hanya berisi judul + chapter.

### 4. `input type="number"` menolak desimal

`step="1"` default di HTML membuat `112.5` ditolak browser. Solusi: `step="any"`.

### 5. Proteksi single-user tanpa membangun sistem auth

Vercel Authentication memblokir request **sebelum** mencapai kode — API dan
HTML sama-sama terlindungi. Zero custom code, gratis.

---

## Screenshot

![Halaman Utama](docs/screenshot1.png)
![Halaman Import](docs/screenshot2.png)
![Halaman Tambah Manga](docs/screenshot3.png)


---

## Cara Menjalankan Lokal

**Prasyarat:** Node 18+, Python 3.10+, akun Neon gratis.

```bash
git clone https://github.com/halik3/manga-tracker.git
cd manga-tracker
cp .env.example .env
# edit .env, isi DATABASE_URL dari Neon (psycopg2 format)
```

**Backend** (terminal 1):

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m api.seed
uvicorn api.index:app --reload
```

**Frontend** (terminal 2):

```bash
npm install
npm run dev
```

Buka http://localhost:5173 · Swagger di http://127.0.0.1:8000/api/docs

---

## Format Import XLSX

Baris pertama = header. Ejaan case-insensitive.

| Kolom | Wajib | Alias |
|-------|-------|-------|
| `title` | ✅ | `title`, `judul`, `manga`, `name` |
| `chapter` | ✅ | `chapter`, `last_chapter`, `ch` |
| `total_chapters` | ⬜ | `total_chapters`, `total` |
| `status` | ⬜ | `status` (`ongoing`/`completed`) |

- Judul sudah ada → **update**
- Judul belum ada → **insert**
- Baris invalid → **dilewati**, dilaporkan di `errors` dengan nomor baris

Generate template: `python -m api.generate_template`

---

## Struktur

```text
manga-tracker/
├── api/                   # FastAPI backend
│   ├── index.py           # Entry + Mangum handler
│   ├── database.py · models.py · schemas.py · seed.py
│   └── routers/           # manga.py, import_xlsx.py
├── src/                   # React frontend
│   ├── components/        # 9 komponen
│   └── lib/api.js
├── vercel.json            # Routing config
└── requirements.txt · package.json
```

---

## Deployment

Vercel Hobby (gratis, non-komersial). Environment variables:

| Name | Value |
|------|-------|
| `DATABASE_URL` | `postgresql://...neon.tech/neondb?sslmode=require` |
| `VITE_API_URL` | `/api` |

Proteksi: Vercel Authentication, scope **All Deployments**.

**Batasan free tier:** Vercel Hobby ~1 juta invocation/bulan, max 60 detik
per function · Neon Free 0.5 GB, scale-to-zero (query pertama setelah idle
~1–2 detik).

---

## Lisensi

MIT.

---

**Dibangun dengan bantuan AI sebagai pasangan pemrograman**, tapi setiap
keputusan teknis di atas dipahami dan diverifikasi via testing manual di
lokal dan produksi.