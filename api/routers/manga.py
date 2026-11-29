from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Manga
from ..schemas import MangaCreate, MangaRead, MangaUpdate

router = APIRouter(prefix="/api/manga", tags=["manga"])


@router.get("", response_model=List[MangaRead])
def list_manga(db: Session = Depends(get_db)):
    """Ambil semua manga, urut berdasarkan judul."""
    return db.query(Manga).order_by(Manga.title.asc()).all()


@router.post("", response_model=MangaRead, status_code=201)
def create_manga(payload: MangaCreate, db: Session = Depends(get_db)):
    """Tambah manga baru. Judul harus unik."""
    manga = Manga(**payload.model_dump())
    db.add(manga)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Judul sudah dipakai manga lain")
    db.refresh(manga)
    return manga


@router.put("/{manga_id}", response_model=MangaRead)
def update_manga(
    manga_id: int,
    payload: MangaUpdate,
    db: Session = Depends(get_db),
):
    """Update manga berdasarkan id. Hanya field yang dikirim yang diubah."""
    manga = db.query(Manga).filter(Manga.id == manga_id).first()
    if not manga:
        raise HTTPException(status_code=404, detail="Manga tidak ditemukan")

    data = payload.model_dump(exclude_unset=True)
    if not data:
        raise HTTPException(status_code=400, detail="Tidak ada field yang diubah")

    for key, value in data.items():
        setattr(manga, key, value)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Judul sudah dipakai manga lain")

    db.refresh(manga)
    return manga


@router.delete("/{manga_id}", status_code=204)
def delete_manga(manga_id: int, db: Session = Depends(get_db)):
    """Hapus manga berdasarkan id."""
    manga = db.query(Manga).filter(Manga.id == manga_id).first()
    if not manga:
        raise HTTPException(status_code=404, detail="Manga tidak ditemukan")

    db.delete(manga)
    db.commit()
    return None