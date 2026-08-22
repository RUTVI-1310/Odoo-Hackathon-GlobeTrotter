from psycopg import AsyncConnection
from typing import List, Dict, Any
from uuid import UUID

from app.repositories.section_repository import SectionRepository
from app.repositories.trip_repository import TripRepository
from app.schemas.section import SectionCreateRequest, SectionUpdateRequest
from app.core.exceptions import NotFoundError, ForbiddenError, AppException

class SectionService:
    def __init__(self, db: AsyncConnection):
        self.section_repo = SectionRepository(db)
        self.trip_repo = TripRepository(db)

    async def _check_trip_ownership(self, user_id: UUID, trip_id: UUID) -> None:
        trip = await self.trip_repo.get_by_id(trip_id)
        if not trip:
            raise NotFoundError("Trip not found")
        if trip["user_id"] != user_id:
            raise ForbiddenError("You do not have permission to modify this trip's sections")

    async def create(self, user_id: UUID, trip_id: UUID, data: SectionCreateRequest) -> Dict[str, Any]:
        await self._check_trip_ownership(user_id, trip_id)
        
        if data.date_range_end < data.date_range_start:
            raise AppException("date_range_end cannot be before date_range_start", status_code=400)
            
        section_data = data.model_dump(exclude_unset=True)
        return await self.section_repo.create(trip_id, section_data)

    async def get_detail(self, user_id: UUID, section_id: UUID) -> Dict[str, Any]:
        section = await self.section_repo.get_by_id(section_id)
        if not section:
            raise NotFoundError("Section not found")
            
        trip = await self.trip_repo.get_by_id(section["trip_id"])
        if not trip or (trip["user_id"] != user_id and not trip["is_public"]):
            raise ForbiddenError("You do not have access to this section")
            
        return section

    async def list_for_trip(self, user_id: UUID, trip_id: UUID) -> List[Dict[str, Any]]:
        trip = await self.trip_repo.get_by_id(trip_id)
        if not trip:
            raise NotFoundError("Trip not found")
            
        if trip["user_id"] != user_id and not trip["is_public"]:
            raise ForbiddenError("You do not have access to this trip's sections")
            
        return await self.section_repo.list_for_trip(trip_id)

    async def update(self, user_id: UUID, section_id: UUID, data: SectionUpdateRequest) -> Dict[str, Any]:
        section = await self.section_repo.get_by_id(section_id)
        if not section:
            raise NotFoundError("Section not found")
            
        await self._check_trip_ownership(user_id, section["trip_id"])
        
        update_data = data.model_dump(exclude_unset=True)
        if not update_data:
            return section
            
        if "date_range_start" in update_data or "date_range_end" in update_data:
            new_start = update_data.get("date_range_start", section["date_range_start"])
            new_end = update_data.get("date_range_end", section["date_range_end"])
            if new_end < new_start:
                raise AppException("date_range_end cannot be before date_range_start", status_code=400)
                
        return await self.section_repo.update(section_id, update_data)

    async def delete(self, user_id: UUID, section_id: UUID) -> None:
        section = await self.section_repo.get_by_id(section_id)
        if not section:
            raise NotFoundError("Section not found")
            
        await self._check_trip_ownership(user_id, section["trip_id"])
        await self.section_repo.delete(section_id)
