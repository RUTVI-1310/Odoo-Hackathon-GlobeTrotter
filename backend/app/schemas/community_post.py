from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class CommunityPostCreate(BaseModel):
    title: str
    content: str
    trip_id: Optional[int] = None
    image_url: Optional[str] = None

class CommunityPostResponse(BaseModel):
    id: int
    user_id: int
    title: str
    content: str
    trip_id: Optional[int] = None
    image_url: Optional[str] = None
    likes_count: int
    created_at: datetime
    
class CommunityPostListResponse(BaseModel):
    posts: List[CommunityPostResponse]
