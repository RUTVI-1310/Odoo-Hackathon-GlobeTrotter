from psycopg import AsyncConnection
from app.repositories.user_repository import UserRepository
from app.schemas.auth import RegisterRequest, LoginRequest
from app.core.security import hash_password, verify_password, create_access_token
from app.core.exceptions import ConflictError, UnauthorizedError

class AuthService:
    def __init__(self, db: AsyncConnection):
        self.user_repo = UserRepository(db)
        
    async def register(self, data: RegisterRequest) -> str:
        existing_user = await self.user_repo.get_by_email(data.email)
        if existing_user:
            raise ConflictError("User with this email already exists")
            
        user_data = {
            "username": data.email,
            "first_name": data.first_name,
            "last_name": data.last_name,
            "email": data.email,
            "password_hash": hash_password(data.password),
            "phone": data.phone,
            "city": data.city,
            "country": data.country,
            "additional_info": data.additional_info,
        }
        
        user = await self.user_repo.create(user_data)
        return create_access_token(user["id"])
        
    async def login(self, data: LoginRequest) -> str:
        user = await self.user_repo.get_by_email(data.email)
        if not user:
            raise UnauthorizedError("Invalid email or password")
            
        if not verify_password(data.password, user["password_hash"]):
            raise UnauthorizedError("Invalid email or password")
            
        return create_access_token(user["id"])
