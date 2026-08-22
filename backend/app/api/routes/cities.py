from fastapi import APIRouter, Depends, Query
from psycopg import AsyncConnection
from typing import Optional
from uuid import UUID

from app.db.connection import get_db
from app.dependencies.auth import get_current_user
from app.schemas.city import CityResponse, CityListResponse
from app.services.discovery_service import DiscoveryService

router = APIRouter(prefix="/api/cities", tags=["cities"])

@router.get("", response_model=CityListResponse)
async def search_cities(
    q: Optional[str] = Query(None, description="Search term for city or country name"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    popular: bool = Query(False, description="Set to true to get only popular cities"),
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    discovery_service = DiscoveryService(db)
    
    if popular:
        cities = await discovery_service.get_popular_cities(limit=limit)
    else:
        cities = await discovery_service.list_cities(query=q, limit=limit, offset=offset)
        
    return {"cities": cities}

@router.get("/{city_id}", response_model=CityResponse)
async def get_city(
    city_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    discovery_service = DiscoveryService(db)
    return await discovery_service.get_city(city_id)
