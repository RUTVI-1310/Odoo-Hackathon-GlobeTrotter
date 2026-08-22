from psycopg import AsyncConnection
from typing import List, Dict, Any, Optional
from uuid import UUID

from app.repositories.user_repository import UserRepository
from app.repositories.saved_city_repository import SavedCityRepository
from app.repositories.city_repository import CityRepository
from app.core.exceptions import NotFoundError, ForbiddenError

class UserService:
    def __init__(self, db: AsyncConnection):
        self.user_repo = UserRepository(db)
        self.saved_city_repo = SavedCityRepository(db)
        self.city_repo = CityRepository(db)

    async def get_profile(self, user_id: UUID) -> Dict[str, Any]:
        user = await self.user_repo.get_by_id(user_id)
        if not user:
            raise NotFoundError("User not found")
        # Remove password hash before returning
        user.pop("password_hash", None)
        user["photo_url"] = user.pop("profile_photo", None)
        user["phone_number"] = user.pop("phone", None)
        return user

    async def save_city(self, user_id: UUID, city_id: UUID) -> Dict[str, Any]:
        city = await self.city_repo.get_by_id(city_id)
        if not city:
            raise NotFoundError("City not found")
        
        # In a real app we might want to check if it's already saved
        return await self.saved_city_repo.add(user_id, city_id)

    async def unsave_city(self, user_id: UUID, city_id: UUID) -> bool:
        success = await self.saved_city_repo.remove(user_id, city_id)
        if not success:
            raise NotFoundError("Saved city not found")
        return success

    async def list_saved_cities(self, user_id: UUID) -> List[Dict[str, Any]]:
        return await self.saved_city_repo.list_by_user(user_id)
