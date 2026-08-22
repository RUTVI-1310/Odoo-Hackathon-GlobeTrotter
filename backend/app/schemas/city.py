from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID

class CityResponse(BaseModel):
    id: UUID
    name: str
    country: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    is_popular: bool = False

class CityListResponse(BaseModel):
    cities: List[CityResponse]
