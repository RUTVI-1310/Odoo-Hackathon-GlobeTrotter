from fastapi import APIRouter, Depends, Query, status
from psycopg import AsyncConnection
from uuid import UUID

from app.db.connection import get_db
from app.dependencies.auth import get_current_user
from app.schemas.saved_city import SavedCityCreate, SavedCityListResponse
from app.services.user_service import UserService

router = APIRouter(prefix="/api/users", tags=["users"])

@router.get("/me")
async def get_my_profile(
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    user_service = UserService(db)
    return await user_service.get_profile(UUID(current_user["id"]))

@router.post("/me/saved-cities", status_code=status.HTTP_201_CREATED)
async def save_city(
    data: SavedCityCreate,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    user_service = UserService(db)
    return await user_service.save_city(UUID(current_user["id"]), data.city_id)

@router.delete("/me/saved-cities/{city_id}", status_code=status.HTTP_204_NO_CONTENT)
async def unsave_city(
    city_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    user_service = UserService(db)
    await user_service.unsave_city(UUID(current_user["id"]), city_id)
    return None

@router.get("/me/saved-cities", response_model=SavedCityListResponse)
async def list_saved_cities(
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    user_service = UserService(db)
    saved_cities = await user_service.list_saved_cities(UUID(current_user["id"]))
    return {"saved_cities": saved_cities}
