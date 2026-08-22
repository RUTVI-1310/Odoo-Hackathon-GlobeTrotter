from psycopg import AsyncConnection
from typing import List, Dict, Any, Optional
from uuid import UUID

from app.repositories.city_repository import CityRepository
from app.repositories.discovery_activity_repository import DiscoveryActivityRepository
from app.core.exceptions import NotFoundError

class DiscoveryService:
    def __init__(self, db: AsyncConnection):
        self.city_repo = CityRepository(db)
        self.activity_repo = DiscoveryActivityRepository(db)

    async def get_city(self, city_id: UUID) -> Dict[str, Any]:
        city = await self.city_repo.get_by_id(city_id)
        if not city:
            raise NotFoundError("City not found")
        return city

    async def list_cities(self, query: Optional[str] = None, limit: int = 20, offset: int = 0) -> List[Dict[str, Any]]:
        return await self.city_repo.list_cities(query=query, limit=limit, offset=offset)

    async def get_popular_cities(self, limit: int = 10) -> List[Dict[str, Any]]:
        return await self.city_repo.get_popular(limit=limit)

    async def get_discovery_activity(self, activity_id: UUID) -> Dict[str, Any]:
        activity = await self.activity_repo.get_by_id(activity_id)
        if not activity:
            raise NotFoundError("Discovery activity not found")
        return activity

    async def list_activities_by_city(self, city_id: UUID, type_filter: Optional[str] = None, limit: int = 20, offset: int = 0) -> List[Dict[str, Any]]:
        # Ensure city exists
        city = await self.city_repo.get_by_id(city_id)
        if not city:
            raise NotFoundError("City not found")
            
        return await self.activity_repo.get_by_city(city_id, type_filter=type_filter, limit=limit, offset=offset)
