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

    async def get_aggregated_budget(self, trip_id: UUID) -> List[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                """
                SELECT 
                    s.id as section_id,
                    s.title as section_title,
                    COALESCE(s.budget, 0) as allocated_budget,
                    COALESCE(SUM(a.expense), 0) as actual_cost,
                    COALESCE(SUM(a.expense) FILTER (WHERE a.type = 'transport'), 0) as transport,
                    COALESCE(SUM(a.expense) FILTER (WHERE a.type = 'stay'), 0) as stay,
                    COALESCE(SUM(a.expense) FILTER (WHERE a.type = 'activities'), 0) as activities,
                    COALESCE(SUM(a.expense) FILTER (WHERE a.type = 'meals'), 0) as meals,
                    COALESCE(SUM(a.expense) FILTER (WHERE a.type NOT IN ('transport', 'stay', 'activities', 'meals')), 0) as other
                FROM itinerary_sections s
                LEFT JOIN itinerary_activities a ON a.section_id = s.id
                WHERE s.trip_id = %s
                GROUP BY s.id, s.title, s.budget, s."order", s.date_range_start
                ORDER BY s."order" ASC, s.date_range_start ASC
                """,
                (trip_id,)
            )
            return await cur.fetchall()

    async def get_aggregated_itinerary(self, trip_id: UUID) -> List[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                """
                SELECT 
                    s.*,
                    COALESCE(
                        (
                            SELECT jsonb_agg(
                                jsonb_build_object(
                                    'day', a.day,
                                    'activities', a.activities
                                )
                            )
                            FROM (
                                SELECT 
                                    ia.day,
                                    jsonb_agg(to_jsonb(ia.*) ORDER BY ia.created_at ASC) as activities
                                FROM itinerary_activities ia
                                WHERE ia.section_id = s.id
                                GROUP BY ia.day
                                ORDER BY ia.day ASC
                            ) a
                        ),
                        '[]'::jsonb
                    ) as days
                FROM itinerary_sections s
                WHERE s.trip_id = %s
                ORDER BY s."order" ASC, s.date_range_start ASC
                """,
                (trip_id,)
            )
            return await cur.fetchall()
