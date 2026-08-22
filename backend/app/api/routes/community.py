from fastapi import APIRouter, Depends, Query, status
from psycopg import AsyncConnection
from uuid import UUID

from app.db.connection import get_db
from app.dependencies.auth import get_current_user
from app.schemas.community_post import CommunityPostCreate, CommunityPostResponse, CommunityPostListResponse
from app.services.community_service import CommunityService

router = APIRouter(prefix="/api/community", tags=["community"])

@router.post("/posts", response_model=CommunityPostResponse, status_code=status.HTTP_201_CREATED)
async def create_post(
    data: CommunityPostCreate,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    community_service = CommunityService(db)
    return await community_service.create_post(UUID(current_user["id"]), data.model_dump())

@router.get("/posts", response_model=CommunityPostListResponse)
async def list_posts(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    community_service = CommunityService(db)
    posts = await community_service.list_posts(limit=limit, offset=offset)
    return {"posts": posts}

@router.post("/posts/{post_id}/like", status_code=status.HTTP_200_OK)
async def like_post(
    post_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncConnection = Depends(get_db)
):
    community_service = CommunityService(db)
    await community_service.like_post(post_id)
    return {"message": "Post liked"}
