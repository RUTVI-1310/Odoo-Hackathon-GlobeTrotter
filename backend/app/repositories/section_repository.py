from psycopg import AsyncConnection
from psycopg.rows import dict_row
from typing import List, Dict, Any, Optional
from uuid import UUID

class SectionRepository:
    def __init__(self, db: AsyncConnection):
        self.db = db

    async def create(self, trip_id: UUID, data: Dict[str, Any]) -> Dict[str, Any]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                """
                INSERT INTO itinerary_sections 
                (trip_id, title, description, date_range_start, date_range_end, budget, "order")
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                RETURNING *
                """,
                (
                    trip_id,
                    data["title"],
                    data.get("description"),
                    data["date_range_start"],
                    data["date_range_end"],
                    data.get("budget"),
                    data.get("order", 0)
                )
            )
            await self.db.commit()
            return await cur.fetchone()

    async def get_by_id(self, section_id: UUID) -> Optional[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                "SELECT * FROM itinerary_sections WHERE id = %s", (section_id,)
            )
            return await cur.fetchone()

    async def list_for_trip(self, trip_id: UUID) -> List[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                """
                SELECT * FROM itinerary_sections 
                WHERE trip_id = %s 
                ORDER BY "order" ASC, date_range_start ASC
                """, 
                (trip_id,)
            )
            return await cur.fetchall()

    async def update(self, section_id: UUID, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        if not data:
            return await self.get_by_id(section_id)
            
        set_clauses = []
        values = []
        for key, value in data.items():
            if key == "order":
                set_clauses.append('"order" = %s')
            else:
                set_clauses.append(f"{key} = %s")
            values.append(value)
            
        values.append(section_id)
        set_clause_str = ", ".join(set_clauses)
        
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                f"""
                UPDATE itinerary_sections 
                SET {set_clause_str}, updated_at = NOW() 
                WHERE id = %s
                RETURNING *
                """,
                tuple(values)
            )
            await self.db.commit()
            return await cur.fetchone()

    async def delete(self, section_id: UUID) -> bool:
        async with self.db.cursor() as cur:
            await cur.execute("DELETE FROM itinerary_sections WHERE id = %s", (section_id,))
            await self.db.commit()
            return cur.rowcount > 0
