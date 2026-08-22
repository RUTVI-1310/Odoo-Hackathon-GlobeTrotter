from psycopg import AsyncConnection
from psycopg.rows import dict_row
from typing import List, Dict, Any, Optional
from uuid import UUID

class SavedCityRepository:
    def __init__(self, db: AsyncConnection):
        self.db = db

    async def add(self, user_id: UUID, city_id: UUID) -> Dict[str, Any]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                "INSERT INTO saved_cities (user_id, city_id) VALUES (%s, %s) RETURNING *",
                (user_id, city_id)
            )
            return await cur.fetchone()

    async def remove(self, user_id: UUID, city_id: UUID) -> bool:
        async with self.db.cursor() as cur:
            await cur.execute(
                "DELETE FROM saved_cities WHERE user_id = %s AND city_id = %s",
                (user_id, city_id)
            )
            return cur.rowcount > 0

    async def list_by_user(self, user_id: UUID) -> List[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                """
                SELECT sc.*, c.name, c.country, c.image_url 
                FROM saved_cities sc
                JOIN cities c ON sc.city_id = c.id
                WHERE sc.user_id = %s
                ORDER BY sc.saved_at DESC
                """,
                (user_id,)
            )
            return await cur.fetchall()

    async def count_by_user(self, user_id: UUID) -> int:
        async with self.db.cursor() as cur:
            await cur.execute("SELECT COUNT(*) FROM saved_cities WHERE user_id = %s", (user_id,))
            result = await cur.fetchone()
            return result[0] if result else 0
