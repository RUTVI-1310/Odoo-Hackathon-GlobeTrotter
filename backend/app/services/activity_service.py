from psycopg import AsyncConnection
from typing import List, Dict, Any
from uuid import UUID

from app.repositories.activity_repository import ActivityRepository
from app.repositories.section_repository import SectionRepository
from app.repositories.trip_repository import TripRepository
from app.schemas.activity import ActivityCreateRequest, ActivityUpdateRequest
from app.core.exceptions import NotFoundError, ForbiddenError, AppException

class ActivityService:
    def __init__(self, db: AsyncConnection):
        self.activity_repo = ActivityRepository(db)
        self.section_repo = SectionRepository(db)
        self.trip_repo = TripRepository(db)

    async def _check_section_ownership(self, user_id: UUID, section_id: UUID) -> Dict[str, Any]:
        section = await self.section_repo.get_by_id(section_id)
        if not section:
            raise NotFoundError("Section not found")
            
        trip = await self.trip_repo.get_by_id(section["trip_id"])
        if not trip or trip["user_id"] != user_id:
            raise ForbiddenError("You do not have permission to modify this section's activities")
            
        return section

    async def create(self, user_id: UUID, section_id: UUID, data: ActivityCreateRequest) -> Dict[str, Any]:
        await self._check_section_ownership(user_id, section_id)
        
        valid_types = ['transport', 'stay', 'activity', 'meal']
        if data.type not in valid_types:
            raise AppException(f"Invalid activity type. Must be one of: {', '.join(valid_types)}", status_code=400)
            
        activity_data = data.model_dump(exclude_unset=True)
        return await self.activity_repo.create(section_id, activity_data)

    async def get_detail(self, user_id: UUID, activity_id: UUID) -> Dict[str, Any]:
        activity = await self.activity_repo.get_by_id(activity_id)
        if not activity:
            raise NotFoundError("Activity not found")
            
        section = await self.section_repo.get_by_id(activity["section_id"])
        trip = await self.trip_repo.get_by_id(section["trip_id"])
        
        if not trip or (trip["user_id"] != user_id and not trip["is_public"]):
            raise ForbiddenError("You do not have access to this activity")
            
        return activity

    async def list_for_section(self, user_id: UUID, section_id: UUID) -> List[Dict[str, Any]]:
        section = await self.section_repo.get_by_id(section_id)
        if not section:
            raise NotFoundError("Section not found")
            
        trip = await self.trip_repo.get_by_id(section["trip_id"])
        if not trip or (trip["user_id"] != user_id and not trip["is_public"]):
            raise ForbiddenError("You do not have access to this section's activities")
            
        return await self.activity_repo.list_for_section(section_id)

    async def update(self, user_id: UUID, activity_id: UUID, data: ActivityUpdateRequest) -> Dict[str, Any]:
        activity = await self.activity_repo.get_by_id(activity_id)
        if not activity:
            raise NotFoundError("Activity not found")
            
        await self._check_section_ownership(user_id, activity["section_id"])
        
        update_data = data.model_dump(exclude_unset=True)
        if not update_data:
            return activity
            
        if "type" in update_data:
            valid_types = ['transport', 'stay', 'activity', 'meal']
            if update_data["type"] not in valid_types:
                raise AppException(f"Invalid activity type. Must be one of: {', '.join(valid_types)}", status_code=400)
                
        return await self.activity_repo.update(activity_id, update_data)

    async def delete(self, user_id: UUID, activity_id: UUID) -> None:
        activity = await self.activity_repo.get_by_id(activity_id)
        if not activity:
            raise NotFoundError("Activity not found")
            
        await self._check_section_ownership(user_id, activity["section_id"])
        await self.activity_repo.delete(activity_id)
