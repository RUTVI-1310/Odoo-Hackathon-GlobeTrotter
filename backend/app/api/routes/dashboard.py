from fastapi import APIRouter, Depends
from psycopg import AsyncConnection
from uuid import UUID

from app.db.connection import get_db
from app.dependencies.auth import get_current_user
from app.schemas.dashboard import DashboardResponse
from app.services.dashboard_service import DashboardService

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@router.get("", response_model=DashboardResponse)
async def get_dashboard(
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    dashboard_service = DashboardService(db)
    return await dashboard_service.get_dashboard_data(UUID(current_user["id"]))
