from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: datetime

    class Config:
        orm_mode = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class ReportCreate(BaseModel):
    latitude: float
    longitude: float
    issue_type: str
    description: str

class ReportResponse(BaseModel):
    id: int
    user_id: int
    latitude: float
    longitude: float
    issue_type: str
    description: str
    status: str
    created_at: datetime

    class Config:
        orm_mode = True
