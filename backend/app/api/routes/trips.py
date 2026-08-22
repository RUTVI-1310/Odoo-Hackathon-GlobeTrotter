import datetime
from fastapi import APIRouter, Depends, status, Query
from psycopg import AsyncConnection
from typing import Optional
from uuid import UUID

from app.db.connection import get_db
from app.dependencies.auth import get_current_user
from app.schemas.trip import TripCreateRequest, TripUpdateRequest, TripDetailResponse, TripListResponse
from app.schemas.budget import TripBudgetResponse
from app.services.trip_service import TripService

router = APIRouter(prefix="/api/trips", tags=["trips"])

@router.get("/calendar")
async def get_calendar(
    month: int = Query(..., ge=1, le=12),
    year: int = Query(...),
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    trip_service = TripService(db)
    trips = await trip_service.list_trips(current_user["id"])
    
    calendar_events = []
    for trip in trips:
        start = trip["start_date"]
        end = trip["end_date"]
        
        # Simple overlap check
        if (start.month == month and start.year == year) or \
           (end.month == month and end.year == year) or \
           (start < datetime.datetime(year, month, 1, tzinfo=datetime.timezone.utc) and end >= datetime.datetime(year, month, 1, tzinfo=datetime.timezone.utc)):
            calendar_events.append({
                "trip_id": trip["id"],
                "name": trip["name"],
                "start_date": trip["start_date"],
                "end_date": trip["end_date"]
            })
            
    return {"events": calendar_events}

@router.post("", response_model=TripDetailResponse, status_code=status.HTTP_201_CREATED)
async def create_trip(
    data: TripCreateRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    trip_service = TripService(db)
    trip = await trip_service.create(current_user["id"], data)
    return trip

@router.get("", response_model=TripListResponse)
async def list_trips(
    status: Optional[str] = Query(None, description="Filter trips by status (upcoming, ongoing, completed)"),
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    trip_service = TripService(db)
    trips = await trip_service.list_for_user(current_user["id"], status)
    return {"trips": trips}

@router.get("/{trip_id}", response_model=TripDetailResponse)
async def get_trip(
    trip_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    trip_service = TripService(db)
    trip = await trip_service.get_detail(current_user["id"], trip_id)
    return trip

@router.patch("/{trip_id}", response_model=TripDetailResponse)
async def update_trip(
    trip_id: UUID,
    data: TripUpdateRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    trip_service = TripService(db)
    trip = await trip_service.update(current_user["id"], trip_id, data)
    return trip

@router.delete("/{trip_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_trip(
    trip_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    trip_service = TripService(db)
    await trip_service.delete(current_user["id"], trip_id)

@router.get("/{trip_id}/itinerary")
async def get_trip_itinerary(
    trip_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    trip_service = TripService(db)
    return await trip_service.get_itinerary(current_user["id"], trip_id)

@router.get("/{trip_id}/budget", response_model=TripBudgetResponse)
async def get_trip_budget(
    trip_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    trip_service = TripService(db)
    return await trip_service.get_budget(current_user["id"], trip_id)

