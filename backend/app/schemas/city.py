from pydantic import BaseModel
from typing import Optional, List

class CityResponse(BaseModel):
    id: int
    name: str
    country: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    is_popular: bool = False

class CityListResponse(BaseModel):
    cities: List[CityResponse]
