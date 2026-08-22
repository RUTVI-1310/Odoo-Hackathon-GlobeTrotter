from psycopg import AsyncConnection
from psycopg.rows import dict_row
from typing import List, Dict, Any, Optional
from uuid import UUID

class TripRepository:
    def __init__(self, db: AsyncConnection):
        self.db = db

    async def create(self, user_id: UUID, trip_data: Dict[str, Any]) -> Dict[str, Any]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                """
                INSERT INTO trips (user_id, name, start_date, end_date, place, description, is_public)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                RETURNING *
                """,
                (
                    user_id,
                    trip_data["name"],
                    trip_data["start_date"],
                    trip_data["end_date"],
                    trip_data["place"],
                    trip_data.get("description"),
                    trip_data.get("is_public", False)
                )
            )
            await self.db.commit()
            return await cur.fetchone()

    async def get_by_id(self, trip_id: UUID) -> Optional[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                "SELECT * FROM trips WHERE id = %s", (trip_id,)
            )
            return await cur.fetchone()

    async def list_for_user(self, user_id: UUID) -> List[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                "SELECT * FROM trips WHERE user_id = %s ORDER BY start_date ASC", (user_id,)
            )
            return await cur.fetchall()

    async def update(self, trip_id: UUID, trip_data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        if not trip_data:
            return await self.get_by_id(trip_id)
            
        set_clauses = []
        values = []
        for key, value in trip_data.items():
            set_clauses.append(f"{key} = %s")
            values.append(value)
            
        values.append(trip_id)
        set_clause_str = ", ".join(set_clauses)
        
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                f"""
                UPDATE trips 
                SET {set_clause_str}, updated_at = NOW() 
                WHERE id = %s
                RETURNING *
                """,
                tuple(values)
            )
            await self.db.commit()
            return await cur.fetchone()

    async def delete(self, trip_id: UUID) -> bool:
        async with self.db.cursor() as cur:
            await cur.execute("DELETE FROM trips WHERE id = %s", (trip_id,))
            await self.db.commit()
            return cur.rowcount > 0
            
    async def get_by_share_token(self, token: str) -> Optional[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                "SELECT * FROM trips WHERE share_token = %s", (token,)
            )
            return await cur.fetchone()
