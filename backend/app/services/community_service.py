from psycopg import AsyncConnection
from typing import List, Dict, Any, Optional
from uuid import UUID

from app.repositories.community_post_repository import CommunityPostRepository
from app.core.exceptions import NotFoundError, ForbiddenError

class CommunityService:
    def __init__(self, db: AsyncConnection):
        self.post_repo = CommunityPostRepository(db)

    async def create_post(self, user_id: UUID, data: dict) -> Dict[str, Any]:
        return await self.post_repo.create(user_id, data)

    async def list_posts(self, limit: int = 20, offset: int = 0) -> List[Dict[str, Any]]:
        return await self.post_repo.list_posts(limit=limit, offset=offset)

    async def get_post(self, post_id: UUID) -> Dict[str, Any]:
        post = await self.post_repo.get_by_id(post_id)
        if not post:
            raise NotFoundError("Community post not found")
        return post

    async def like_post(self, post_id: UUID) -> bool:
        success = await self.post_repo.increment_likes(post_id)
        if not success:
            raise NotFoundError("Community post not found")
        return success
