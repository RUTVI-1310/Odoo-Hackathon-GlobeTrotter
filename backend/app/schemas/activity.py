from pydantic import BaseModel, Field
from typing import Optional
from uuid import UUID
from datetime import datetime

class ActivityCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    type: str = Field(..., min_length=1, max_length=50)
    day: int = 1
    expense: float = 0.0
    duration_minutes: Optional[int] = None
    notes: Optional[str] = None

class ActivityUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    type: Optional[str] = Field(None, min_length=1, max_length=50)
    day: Optional[int] = None
    expense: Optional[float] = None
    duration_minutes: Optional[int] = None
    notes: Optional[str] = None

class ActivityResponse(BaseModel):
    id: UUID
    section_id: UUID
    name: str
    type: str
    day: int
    expense: float
    duration_minutes: Optional[int] = None
    notes: Optional[str] = None
    created_at: datetime
