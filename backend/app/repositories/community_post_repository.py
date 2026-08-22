from psycopg import AsyncConnection
from psycopg.rows import dict_row
from typing import List, Dict, Any, Optional
from uuid import UUID

class CommunityPostRepository:
    def __init__(self, db: AsyncConnection):
        self.db = db

    async def create(self, user_id: UUID, data: dict) -> Dict[str, Any]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                """
                INSERT INTO community_posts (user_id, title, content, trip_id, image_url)
                VALUES (%s, %s, %s, %s, %s) RETURNING *
                """,
                (user_id, data.get("title"), data.get("content"), data.get("trip_id"), data.get("image_url"))
            )
            return await cur.fetchone()

    async def list_posts(self, limit: int = 20, offset: int = 0) -> List[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                """
                SELECT p.*, u.full_name as author_name 
                FROM community_posts p
                JOIN users u ON p.user_id = u.id
                ORDER BY p.created_at DESC
                LIMIT %s OFFSET %s
                """,
                (limit, offset)
            )
            return await cur.fetchall()
            
    async def get_by_id(self, post_id: UUID) -> Optional[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute("SELECT * FROM community_posts WHERE id = %s", (post_id,))
            return await cur.fetchone()

    async def increment_likes(self, post_id: UUID) -> bool:
        async with self.db.cursor() as cur:
            await cur.execute("UPDATE community_posts SET likes_count = likes_count + 1 WHERE id = %s", (post_id,))
            return cur.rowcount > 0
