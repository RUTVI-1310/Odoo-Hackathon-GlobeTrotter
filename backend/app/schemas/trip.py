from pydantic import BaseModel, Field
from typing import Optional, List
from uuid import UUID
from datetime import date, datetime

class TripCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    start_date: date
    end_date: date
    place: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    is_public: bool = False

class TripUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    place: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = None
    is_public: Optional[bool] = None

class TripBriefResponse(BaseModel):
    id: UUID
    name: str
    start_date: date
    end_date: date
    place: str
    status: str
    is_public: bool

class TripDetailResponse(TripBriefResponse):
    description: Optional[str] = None
    user_id: UUID
    share_token: Optional[str] = None
    created_at: datetime
    updated_at: datetime

class TripListResponse(BaseModel):
    trips: List[TripBriefResponse]
