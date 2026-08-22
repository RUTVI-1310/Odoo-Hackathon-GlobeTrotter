from psycopg import AsyncConnection
from typing import Dict, Any
from uuid import UUID

from app.repositories.trip_repository import TripRepository
from app.repositories.saved_city_repository import SavedCityRepository
from app.repositories.community_post_repository import CommunityPostRepository

class DashboardService:
    def __init__(self, db: AsyncConnection):
        self.trip_repo = TripRepository(db)
        self.saved_city_repo = SavedCityRepository(db)
        self.community_repo = CommunityPostRepository(db)

    async def get_dashboard_data(self, user_id: UUID) -> Dict[str, Any]:
        # 1. Get stats
        saved_places_count = await self.saved_city_repo.count_by_user(user_id)
        
        # Get all trips for this user
        trips = await self.trip_repo.list_for_user(user_id)
        upcoming_trips = [t for t in trips if t.get("status") != "completed"]
        completed_trips = [t for t in trips if t.get("status") == "completed"]
        
        upcoming_trips_count = len(upcoming_trips)
        completed_trips_count = len(completed_trips)
        
        # Format trips for dashboard
        upcoming_trips_summary = []
        for t in sorted(upcoming_trips, key=lambda x: x["start_date"])[:3]:
            upcoming_trips_summary.append({
                "id": t["id"],
                "name": t["name"],
                "start_date": t["start_date"],
                "end_date": t["end_date"],
                "image_url": t.get("image_url"),
                "status": t["status"]
            })
            
        # 2. Get recent community posts
        recent_posts = await self.community_repo.list_posts(limit=5)
        
        return {
            "stats": {
                "upcoming_trips_count": upcoming_trips_count,
                "completed_trips_count": completed_trips_count,
                "saved_places_count": saved_places_count
            },
            "upcoming_trips": upcoming_trips_summary,
            "recent_community_posts": recent_posts
        }
