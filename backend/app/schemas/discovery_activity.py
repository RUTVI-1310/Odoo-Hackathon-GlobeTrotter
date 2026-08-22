from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID

class DiscoveryActivityResponse(BaseModel):
    id: UUID
    city_id: UUID
    name: str
    type: str
    description: Optional[str] = None
    estimated_expense: float
    duration_minutes: Optional[int] = None
    image_url: Optional[str] = None
    rating: Optional[float] = None

class DiscoveryActivityListResponse(BaseModel):
    activities: List[DiscoveryActivityResponse]
