from pydantic import BaseModel
from typing import List
from uuid import UUID
from datetime import datetime

class SavedCityCreate(BaseModel):
    city_id: UUID

class SavedCityResponse(BaseModel):
    id: UUID
    user_id: UUID
    city_id: UUID
    saved_at: datetime

class SavedCityListResponse(BaseModel):
    saved_cities: List[SavedCityResponse]
