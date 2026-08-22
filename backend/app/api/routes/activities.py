from fastapi import APIRouter, Depends, status
from psycopg import AsyncConnection
from uuid import UUID
from typing import List

from app.db.connection import get_db
from app.dependencies.auth import get_current_user
from app.schemas.activity import ActivityCreateRequest, ActivityUpdateRequest, ActivityResponse
from app.services.activity_service import ActivityService

router = APIRouter(prefix="/api/sections/{section_id}/activities", tags=["activities"])
activity_router = APIRouter(prefix="/api/activities", tags=["activities"])

@router.post("", response_model=ActivityResponse, status_code=status.HTTP_201_CREATED)
async def create_activity(
    section_id: UUID,
    data: ActivityCreateRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    activity_service = ActivityService(db)
    return await activity_service.create(current_user["id"], section_id, data)

@router.get("", response_model=List[ActivityResponse])
async def list_activities(
    section_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    activity_service = ActivityService(db)
    return await activity_service.list_for_section(current_user["id"], section_id)

@activity_router.get("/{activity_id}", response_model=ActivityResponse)
async def get_activity(
    activity_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    activity_service = ActivityService(db)
    return await activity_service.get_detail(current_user["id"], activity_id)

@activity_router.patch("/{activity_id}", response_model=ActivityResponse)
async def update_activity(
    activity_id: UUID,
    data: ActivityUpdateRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    activity_service = ActivityService(db)
    return await activity_service.update(current_user["id"], activity_id, data)

@activity_router.delete("/{activity_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_activity(
    activity_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    activity_service = ActivityService(db)
    await activity_service.delete(current_user["id"], activity_id)
