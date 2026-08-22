from psycopg import AsyncConnection
from psycopg.rows import dict_row
from typing import Optional, Dict, Any
from uuid import UUID

class UserRepository:
    def __init__(self, db: AsyncConnection):
        self.db = db

    async def get_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                "SELECT * FROM users WHERE email = %s", (email,)
            )
            return await cur.fetchone()

    async def get_by_id(self, user_id: UUID) -> Optional[Dict[str, Any]]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                "SELECT * FROM users WHERE id = %s", (user_id,)
            )
            return await cur.fetchone()

    async def create(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        async with self.db.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                """
                INSERT INTO users (username, first_name, last_name, email, password_hash, phone, city, country, additional_info, full_name)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING *
                """,
                (
                    user_data.get("username", user_data["email"]),
                    user_data["first_name"],
                    user_data["last_name"],
                    user_data["email"],
                    user_data["password_hash"],
                    user_data.get("phone"),
                    user_data.get("city"),
                    user_data.get("country"),
                    user_data.get("additional_info"),
                    f'{user_data["first_name"]} {user_data["last_name"]}'.strip(),
                )
            )
            await self.db.commit()
            return await cur.fetchone()
