from fastapi import APIRouter, Depends, status
from psycopg import AsyncConnection
from uuid import UUID

from app.db.connection import get_db
from app.dependencies.auth import get_current_user
from app.services.trip_service import TripService

router = APIRouter(prefix="/api/sharing", tags=["sharing"])

@router.post("/trips/{trip_id}/share", status_code=status.HTTP_200_OK)
async def share_trip(
    trip_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    trip_service = TripService(db)
    trip = await trip_service.get_trip(trip_id)
    return {"shareable_link": f"https://globetrotter.app/shared/trips/{trip_id}"}
