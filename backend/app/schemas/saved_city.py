from pydantic import BaseModel
from typing import List
from datetime import datetime

class SavedCityCreate(BaseModel):
    city_id: int

class SavedCityResponse(BaseModel):
    id: int
    user_id: int
    city_id: int
    saved_at: datetime

class SavedCityListResponse(BaseModel):
    saved_cities: List[SavedCityResponse]
