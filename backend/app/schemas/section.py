from pydantic import BaseModel, Field
from typing import Optional
from uuid import UUID
from datetime import date, datetime

class SectionCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    date_range_start: date
    date_range_end: date
    budget: Optional[float] = None
    order: int = 0

class SectionUpdateRequest(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = None
    date_range_start: Optional[date] = None
    date_range_end: Optional[date] = None
    budget: Optional[float] = None
    order: Optional[int] = None

class SectionResponse(BaseModel):
    id: UUID
    trip_id: UUID
    title: str
    description: Optional[str] = None
    date_range_start: date
    date_range_end: date
    budget: Optional[float] = None
    order: int
    created_at: datetime
