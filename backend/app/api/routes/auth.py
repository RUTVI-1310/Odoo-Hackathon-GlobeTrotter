from fastapi import APIRouter, Depends, status
from psycopg import AsyncConnection
from app.db.connection import get_db
from app.schemas.auth import RegisterRequest, LoginRequest, AuthResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(data: RegisterRequest, db: AsyncConnection = Depends(get_db)):
    auth_service = AuthService(db)
    token = await auth_service.register(data)
    return AuthResponse(token=token)

@router.post("/login", response_model=AuthResponse)
async def login(data: LoginRequest, db: AsyncConnection = Depends(get_db)):
    auth_service = AuthService(db)
    token = await auth_service.login(data)
    return AuthResponse(token=token)
