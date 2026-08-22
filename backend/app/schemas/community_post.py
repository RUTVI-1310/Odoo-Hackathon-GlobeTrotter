from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime

class CommunityPostCreate(BaseModel):
    title: str
    content: str
    trip_id: Optional[UUID] = None
    image_url: Optional[str] = None

class CommunityPostResponse(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    content: str
    trip_id: Optional[UUID] = None
    image_url: Optional[str] = None
    likes_count: int
    created_at: datetime
    
class CommunityPostListResponse(BaseModel):
    posts: List[CommunityPostResponse]
