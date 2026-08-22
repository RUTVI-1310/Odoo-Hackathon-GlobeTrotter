from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from psycopg import AsyncConnection
import jwt
from uuid import UUID

from app.core.config import settings
from app.core.exceptions import UnauthorizedError
from app.db.connection import get_db
from app.repositories.user_repository import UserRepository

security = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncConnection = Depends(get_db)
) -> dict:
    try:
        decoded_token = jwt.decode(
            credentials.credentials, settings.JWT_SECRET, algorithms=["HS256"]
        )
        user_id = decoded_token.get("sub")
        if not user_id:
            raise UnauthorizedError("Invalid token format")
            
        user_repo = UserRepository(db)
        user = await user_repo.get_by_id(UUID(user_id))
        
        if not user:
            raise UnauthorizedError("User not found")
            
        return user
        
    except jwt.ExpiredSignatureError:
        raise UnauthorizedError("Token expired")
    except jwt.InvalidTokenError:
        raise UnauthorizedError("Invalid token")
    except Exception:
        raise UnauthorizedError("Could not validate credentials")
