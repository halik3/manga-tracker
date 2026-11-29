"""
Jalankan sekali: python -m api.seed
Script ini: (1) membuat tabel jika belum ada, (2) mengisi data contoh.
Kalau tabel sudah punya data, seeding di-skip (aman dijalankan ulang).
"""
from .database import Base, SessionLocal, engine
from .models import Manga

SAMPLE = [
    {"title": "One Piece", "last_chapter": 1100, "total_chapters": None, "status": "ongoing"},
    {"title": "Naruto", "last_chapter": 700, "total_chapters": 700, "status": "completed"},
    {"title": "Jujutsu Kaisen", "last_chapter": 271, "total_chapters": 271, "status": "completed"},
    {"title": "Blue Lock", "last_chapter": 280, "total_chapters": None, "status": "ongoing"},
]


def main() -> None:
    print("Membuat tabel jika belum ada ...")
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        existing = db.query(Manga).count()
        if existing > 0:
            print(f"Tabel manga sudah berisi {existing} baris. Seeding dilewati.")
            return

        db.add_all([Manga(**row) for row in SAMPLE])
        db.commit()
        print(f"Seed berhasil: {len(SAMPLE)} manga ditambahkan.")
    finally:
        db.close()


if __name__ == "__main__":
    main()