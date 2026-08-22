from psycopg_pool import AsyncConnectionPool
from psycopg import AsyncConnection
from typing import AsyncGenerator
from app.core.config import settings

# Global pool instance
pool: AsyncConnectionPool | None = None

def get_pool() -> AsyncConnectionPool:
    global pool
    if pool is None:
        raise RuntimeError("Database pool has not been initialized.")
    return pool

async def get_db() -> AsyncGenerator[AsyncConnection, None]:
    """
    Dependency that yields a database connection from the pool.
    """
    db_pool = get_pool()
    async with db_pool.connection() as conn:
        yield conn
