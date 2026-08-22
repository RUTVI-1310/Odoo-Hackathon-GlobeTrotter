from pydantic import BaseModel, EmailStr
from typing import Optional
from uuid import UUID
from datetime import datetime

class UserBriefResponse(BaseModel):
    id: UUID
    first_name: str
    last_name: str
    email: EmailStr
    photo_url: Optional[str] = None

class UserProfileResponse(UserBriefResponse):
    phone_number: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    additional_info: Optional[str] = None
    role: str
    created_at: datetime
    updated_at: datetime

class UserUpdateRequest(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone_number: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    photo_url: Optional[str] = None
    additional_info: Optional[str] = None
