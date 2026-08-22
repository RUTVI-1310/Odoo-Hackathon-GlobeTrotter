from fastapi import APIRouter, Depends, status
from psycopg import AsyncConnection
from uuid import UUID
from typing import List

from app.db.connection import get_db
from app.dependencies.auth import get_current_user
from app.schemas.section import SectionCreateRequest, SectionUpdateRequest, SectionResponse
from app.services.section_service import SectionService

router = APIRouter(prefix="/api/trips/{trip_id}/sections", tags=["sections"])
section_router = APIRouter(prefix="/api/sections", tags=["sections"])

@router.post("", response_model=SectionResponse, status_code=status.HTTP_201_CREATED)
async def create_section(
    trip_id: UUID,
    data: SectionCreateRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    section_service = SectionService(db)
    return await section_service.create(current_user["id"], trip_id, data)

@router.get("", response_model=List[SectionResponse])
async def list_sections(
    trip_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    section_service = SectionService(db)
    return await section_service.list_for_trip(current_user["id"], trip_id)

@section_router.get("/{section_id}", response_model=SectionResponse)
async def get_section(
    section_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    section_service = SectionService(db)
    return await section_service.get_detail(current_user["id"], section_id)

@section_router.patch("/{section_id}", response_model=SectionResponse)
async def update_section(
    section_id: UUID,
    data: SectionUpdateRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    section_service = SectionService(db)
    return await section_service.update(current_user["id"], section_id, data)

@section_router.delete("/{section_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_section(
    section_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    section_service = SectionService(db)
    await section_service.delete(current_user["id"], section_id)
