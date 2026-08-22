from psycopg import AsyncConnection
from psycopg.rows import dict_row
from typing import List, Dict, Any, Optional
from uuid import UUID

class DiscoveryActivityRepository:
    def __init__(self, db: AsyncConnection):
        self.db = db

    async def get_by_id(self, activity_id: UUID) -> Optional[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute("SELECT * FROM discovery_activities WHERE id = %s", (activity_id,))
            return await cur.fetchone()

    async def get_by_city(self, city_id: UUID, type_filter: Optional[str] = None, limit: int = 20, offset: int = 0) -> List[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            if type_filter:
                await cur.execute(
                    "SELECT * FROM discovery_activities WHERE city_id = %s AND type = %s ORDER BY rating DESC NULLS LAST LIMIT %s OFFSET %s", 
                    (city_id, type_filter, limit, offset)
                )
            else:
                await cur.execute(
                    "SELECT * FROM discovery_activities WHERE city_id = %s ORDER BY rating DESC NULLS LAST LIMIT %s OFFSET %s", 
                    (city_id, limit, offset)
                )
            return await cur.fetchall()
