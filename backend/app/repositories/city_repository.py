from psycopg import AsyncConnection
from psycopg.rows import dict_row
from typing import List, Dict, Any, Optional
from uuid import UUID

class CityRepository:
    def __init__(self, db: AsyncConnection):
        self.db = db

    async def get_by_id(self, city_id: UUID) -> Optional[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute("SELECT * FROM cities WHERE id = %s", (city_id,))
            return await cur.fetchone()

    async def list_cities(self, query: Optional[str] = None, limit: int = 20, offset: int = 0) -> List[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            if query:
                await cur.execute(
                    "SELECT * FROM cities WHERE name ILIKE %s OR country ILIKE %s ORDER BY is_popular DESC, name ASC LIMIT %s OFFSET %s", 
                    (f"%{query}%", f"%{query}%", limit, offset)
                )
            else:
                await cur.execute(
                    "SELECT * FROM cities ORDER BY is_popular DESC, name ASC LIMIT %s OFFSET %s", 
                    (limit, offset)
                )
            return await cur.fetchall()

    async def get_popular(self, limit: int = 10) -> List[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                "SELECT * FROM cities WHERE is_popular = TRUE ORDER BY name ASC LIMIT %s", 
                (limit,)
            )
            return await cur.fetchall()
