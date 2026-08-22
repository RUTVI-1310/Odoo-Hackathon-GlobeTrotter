from psycopg import AsyncConnection
from psycopg.rows import dict_row
from typing import List, Dict, Any, Optional
from uuid import UUID

class ActivityRepository:
    def __init__(self, db: AsyncConnection):
        self.db = db

    async def create(self, section_id: UUID, data: Dict[str, Any]) -> Dict[str, Any]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                """
                INSERT INTO itinerary_activities 
                (section_id, name, type, day, expense, duration_minutes, notes)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                RETURNING *
                """,
                (
                    section_id,
                    data["name"],
                    data["type"],
                    data.get("day", 1),
                    data.get("expense", 0.0),
                    data.get("duration_minutes"),
                    data.get("notes")
                )
            )
            await self.db.commit()
            return await cur.fetchone()

    async def get_by_id(self, activity_id: UUID) -> Optional[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                "SELECT * FROM itinerary_activities WHERE id = %s", (activity_id,)
            )
            return await cur.fetchone()

    async def list_for_section(self, section_id: UUID) -> List[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                """
                SELECT * FROM itinerary_activities 
                WHERE section_id = %s 
                ORDER BY day ASC, created_at ASC
                """, 
                (section_id,)
            )
            return await cur.fetchall()
            
    async def list_for_trip(self, trip_id: UUID) -> List[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                """
                SELECT a.*, s.title as section_title
                FROM itinerary_activities a
                JOIN itinerary_sections s ON a.section_id = s.id
                WHERE s.trip_id = %s
                ORDER BY a.day ASC, a.created_at ASC
                """, 
                (trip_id,)
            )
            return await cur.fetchall()

    async def update(self, activity_id: UUID, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        if not data:
            return await self.get_by_id(activity_id)
            
        set_clauses = []
        values = []
        for key, value in data.items():
            set_clauses.append(f"{key} = %s")
            values.append(value)
            
        values.append(activity_id)
        set_clause_str = ", ".join(set_clauses)
        
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                f"""
                UPDATE itinerary_activities 
                SET {set_clause_str}, updated_at = NOW() 
                WHERE id = %s
                RETURNING *
                """,
                tuple(values)
            )
            await self.db.commit()
            return await cur.fetchone()

    async def delete(self, activity_id: UUID) -> bool:
        async with self.db.cursor() as cur:
            await cur.execute("DELETE FROM itinerary_activities WHERE id = %s", (activity_id,))
            await self.db.commit()
            return cur.rowcount > 0
