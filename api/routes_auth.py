from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from datetime import timedelta, datetime

from . import schemas, auth, database

router = APIRouter()

@router.post("/register", response_model=schemas.UserResponse)
async def register(user_in: schemas.UserCreate, db = Depends(database.get_db)):
    # Check if email exists
    user = await db.users.find_one({"email": user_in.email})
    if user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user_in.password)
    # The first user registers as ADMIN
    count = await db.users.count_documents({})
    role = "ADMIN" if count == 0 else "USER"

    db_user = {
        "name": user_in.name,
        "email": user_in.email,
        "password_hash": hashed_password,
        "role": role,
        "created_at": datetime.utcnow()
    }
    
    result = await db.users.insert_one(db_user)
    db_user["_id"] = str(result.inserted_id)
    return db_user

@router.post("/login", response_model=schemas.Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db = Depends(database.get_db)):
    user = await db.users.find_one({"email": form_data.username})
    if not user or not auth.verify_password(form_data.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user["email"], "role": user["role"]}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=schemas.UserResponse)
async def read_users_me(current_user: dict = Depends(auth.get_current_user)):
    current_user["_id"] = str(current_user["_id"])
    return current_user
