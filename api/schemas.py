from datetime import datetime
from typing import Literal, Optional, Union

from pydantic import BaseModel, ConfigDict, Field

Chapter = Union[int, float]


class MangaBase(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    last_chapter: Chapter = Field(ge=0)
    total_chapters: Optional[int] = Field(default=None, ge=0)
    status: Literal["ongoing", "completed"] = "ongoing"


class MangaCreate(MangaBase):
    pass


class MangaUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    last_chapter: Optional[Chapter] = Field(default=None, ge=0)
    total_chapters: Optional[int] = Field(default=None, ge=0)
    status: Optional[Literal["ongoing", "completed"]] = None


class MangaRead(MangaBase):
    id: int
    last_updated: datetime
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)