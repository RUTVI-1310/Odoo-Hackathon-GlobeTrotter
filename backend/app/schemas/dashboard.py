from pydantic import BaseModel
from typing import List, Optional, Any, Dict
from datetime import datetime

class DashboardTripSummary(BaseModel):
    id: int
    name: str
    start_date: datetime
    end_date: datetime
    image_url: Optional[str] = None
    status: str

class DashboardStats(BaseModel):
    upcoming_trips_count: int
    completed_trips_count: int
    saved_places_count: int
    
class DashboardResponse(BaseModel):
    stats: DashboardStats
    upcoming_trips: List[DashboardTripSummary]
    recent_community_posts: List[Dict[str, Any]]
