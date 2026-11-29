from sqlalchemy import Column, Float, Integer, String, DateTime, func
from .database import Base


class Manga(Base):
    __tablename__ = "manga"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, unique=True, nullable=False, index=True)
    last_chapter = Column(Float, nullable=False, default=0.0)
    total_chapters = Column(Integer, nullable=True)
    status = Column(String, nullable=False, default="ongoing")
    last_updated = Column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
    created_at = Column(DateTime(timezone=True), server_default=func.now())