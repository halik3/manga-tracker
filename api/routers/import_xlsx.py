import re
from io import BytesIO
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from openpyxl import load_workbook
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Manga

router = APIRouter(prefix="/api/import-xlsx", tags=["import"])

COLUMN_ALIASES = {
    "title": {"title", "judul", "judul manga", "manga", "name"},
    "last_chapter": {
        "last_chapter", "chapter", "chapter_terakhir", "chapter terakhir",
        "last chapter", "ch", "chap",
    },
    "total_chapters": {"total_chapters", "total_chapter", "total chapter", "total"},
    "status": {"status"},
}

REQUIRED_CANONICAL = ["title", "last_chapter"]
VALID_STATUS = {"ongoing", "completed"}

_NUM_RE = re.compile(r"\d+(?:[.,]\d+)?")
_SEASON_RE = re.compile(r"\bS\d+\b|\bSeason\s*\d+\b", re.IGNORECASE)


def _normalize_header(header_raw):
    return [
        (str(h).strip().lower() if h is not None else "")
        for h in header_raw
    ]


def _detect_columns(header):
    detected = {}
    for canonical, aliases in COLUMN_ALIASES.items():
        for i, h in enumerate(header):
            if h in aliases:
                detected[canonical] = i
                break
    return detected


def _cell(row, idx):
    if idx is None or idx >= len(row):
        return None
    return row[idx]


def _extract_chapter(value) -> Optional[float]:
    if value is None:
        return None
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return float(value) if value >= 0 else None
    text = str(value).strip()
    if not text:
        return None
    text = _SEASON_RE.sub(" ", text)
    nums: List[float] = []
    for m in _NUM_RE.findall(text):
        try:
            nums.append(float(m.replace(",", ".")))
        except ValueError:
            continue
    if not nums:
        return None
    best = max(nums)
    return best if best >= 0 else None


def _parse_row(row, detected):
    title = _cell(row, detected["title"])
    title = str(title).strip() if title is not None else ""
    if not title:
        raise ValueError("title kosong")

    chapter_val = _cell(row, detected["last_chapter"])
    last_chapter = _extract_chapter(chapter_val)
    if last_chapter is None:
        raise ValueError(
            f"chapter tidak bisa dibaca dari nilai {chapter_val!r} "
            f"(tidak ada angka)"
        )

    data: Dict[str, Any] = {"title": title, "last_chapter": last_chapter}

    if "total_chapters" in detected:
        raw = _cell(row, detected["total_chapters"])
        if raw is None or str(raw).strip() == "":
            data["total_chapters"] = None
        else:
            try:
                n = int(float(str(raw).replace(",", ".")))
                if n < 0:
                    raise ValueError
                data["total_chapters"] = n
            except (TypeError, ValueError):
                raise ValueError(f"total_chapters bukan angka: {raw!r}")

    if "status" in detected:
        raw = _cell(row, detected["status"])
        status = (
            str(raw).strip().lower()
            if raw is not None and str(raw).strip()
            else "ongoing"
        )
        if status not in VALID_STATUS:
            raise ValueError(
                f"status harus 'ongoing' atau 'completed', dapat: {status!r}"
            )
        data["status"] = status

    return data


@router.post("")
async def import_xlsx(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    if not file.filename or not file.filename.lower().endswith(".xlsx"):
        raise HTTPException(status_code=400, detail="File harus berekstensi .xlsx")

    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="File kosong")

    try:
        wb = load_workbook(filename=BytesIO(contents), read_only=True, data_only=True)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"File .xlsx tidak bisa dibaca: {e}")

    ws = wb.active
    rows_iter = ws.iter_rows(values_only=True)

    try:
        header_raw = next(rows_iter)
    except StopIteration:
        raise HTTPException(status_code=400, detail="File tidak punya header")

    header = _normalize_header(header_raw)
    detected = _detect_columns(header)

    missing = [c for c in REQUIRED_CANONICAL if c not in detected]
    if missing:
        pretty = {"title": "title/judul", "last_chapter": "last_chapter/chapter"}
        labels = [pretty.get(c, c) for c in missing]
        raise HTTPException(
            status_code=400,
            detail=f"Kolom wajib tidak ditemukan: {', '.join(labels)}",
        )

    manga_by_title: Dict[str, Manga] = {
        m.title: m for m in db.query(Manga).all()
    }

    created = 0
    updated = 0
    errors: List[Dict[str, Any]] = []
    total_rows = 0

    for row_num, row in enumerate(rows_iter, start=2):
        if row is None or all(c is None or str(c).strip() == "" for c in row):
            continue

        total_rows += 1
        try:
            data = _parse_row(row, detected)
        except ValueError as e:
            errors.append({"row": row_num, "message": str(e)})
            continue

        title = data["title"]
        existing = manga_by_title.get(title)

        if existing is not None:
            existing.last_chapter = data["last_chapter"]
            if "total_chapters" in data:
                existing.total_chapters = data["total_chapters"]
            if "status" in data:
                existing.status = data["status"]
            updated += 1
        else:
            payload = {
                "title": title,
                "last_chapter": data["last_chapter"],
                "total_chapters": data.get("total_chapters"),
                "status": data.get("status", "ongoing"),
            }
            new_manga = Manga(**payload)
            db.add(new_manga)
            manga_by_title[title] = new_manga
            created += 1

    try:
        db.commit()
    except IntegrityError as e:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail=f"Gagal menyimpan (kemungkinan duplikat judul): {e.orig}",
        )

    return {
        "filename": file.filename,
        "detected_columns": {k: header[v] for k, v in detected.items()},
        "total_rows": total_rows,
        "created": created,
        "updated": updated,
        "errors": errors,
    }