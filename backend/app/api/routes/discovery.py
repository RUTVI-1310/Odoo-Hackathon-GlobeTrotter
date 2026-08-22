from fastapi import APIRouter, Depends, Query
from psycopg import AsyncConnection
from typing import Optional
from uuid import UUID

from app.db.connection import get_db
from app.dependencies.auth import get_current_user
from app.schemas.discovery_activity import DiscoveryActivityResponse, DiscoveryActivityListResponse
from app.services.discovery_service import DiscoveryService

router = APIRouter(prefix="/api/discovery", tags=["discovery"])

@router.get("/places/{city_id}/activities", response_model=DiscoveryActivityListResponse)
async def get_suggestions(
    city_id: UUID,
    type: Optional[str] = Query(None, description="Filter by type (stay, activity, meal, etc.)"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    discovery_service = DiscoveryService(db)
    activities = await discovery_service.list_activities_by_city(city_id, type_filter=type, limit=limit, offset=offset)
    return {"activities": activities}

@router.get("/activities/{activity_id}", response_model=DiscoveryActivityResponse)
async def get_discovery_activity(
    activity_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    discovery_service = DiscoveryService(db)
    return await discovery_service.get_discovery_activity(activity_id)
