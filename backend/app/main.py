from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from psycopg_pool import AsyncConnectionPool

from app.core.config import settings
from app.core.exceptions import AppException
import app.db.connection as db_conn


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    db_conn.pool = AsyncConnectionPool(conninfo=settings.DATABASE_URL, min_size=5, max_size=20, timeout=30.0, open=False)
    await db_conn.pool.open()
    yield
    # Shutdown
    if db_conn.pool:
        await db_conn.pool.close()


from app.api.routes import auth, trips, sections, activities, cities, discovery, users, sharing, community, dashboard, admin

app = FastAPI(
    title="GlobeTrotter Backend",
    version="0.1.0",
    lifespan=lifespan,
)

app.include_router(auth.router)
app.include_router(trips.router)
app.include_router(sections.router)
app.include_router(sections.section_router)
app.include_router(activities.router)
app.include_router(activities.activity_router)
app.include_router(cities.router)
app.include_router(discovery.router)
app.include_router(users.router)
app.include_router(sharing.router)
app.include_router(community.router)
app.include_router(dashboard.router)
app.include_router(admin.router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Exception handlers
@app.exception_handler(AppException)
async def app_exception_handler(request: Request, exc: AppException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.message},
    )

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # Log exception here in a real app
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
    )

@app.get("/health")
async def health():
    return {
        "status": "ok"
    }
