from fastapi import APIRouter, Depends
from app.dependencies.auth import get_current_admin_user

router = APIRouter(prefix="/api/admin", tags=["Admin"])

@router.get("/analytics")
def get_analytics(current_user: dict = Depends(get_current_admin_user)):
    """
    Mock admin analytics endpoint.
    In a production application, this would verify admin privileges.
    """
    return {
        "total_users": 150,
        "total_trips_planned": 320,
        "active_cities": 45,
        "revenue_generated": 0.0,
        "active_users_today": 12
    }
