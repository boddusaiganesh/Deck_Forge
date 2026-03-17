from datetime import datetime, timedelta
from typing import Optional
import os
import logging

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr

from app.services.database import UserStorage

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/auth", tags=["auth"])

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "deckforge-secret-key-change-in-production-use-env")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
REFRESH_TOKEN_EXPIRE_DAYS = 7

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


class UserPreferences(BaseModel):
    default_theme: str = "midnight"
    default_model: str = "gemini-1.5-flash"
    default_audience: str = "general"
    keyboard_shortcuts: bool = True
    auto_save: bool = True
    language: str = "en"


class User(BaseModel):
    id: str
    email: EmailStr
    name: str
    plan: str = "free"
    avatar_url: Optional[str] = None
    preferences: UserPreferences = UserPreferences()
    created_at: datetime


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str


class UserUpdate(BaseModel):
    name: Optional[str] = None
    avatar_url: Optional[str] = None
    preferences: Optional[UserPreferences] = None


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: User


class TokenData(BaseModel):
    user_id: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def create_refresh_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def decode_token(token: str) -> TokenData:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        token_type: str = payload.get("type", "access")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return TokenData(user_id=user_id)
    except JWTError as e:
        logger.warning(f"JWT decode error: {e}")
        raise HTTPException(status_code=401, detail="Invalid token")


async def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
    token_data = decode_token(token)
    user_data = UserStorage.get_by_id(token_data.user_id)
    
    if user_data is None:
        raise HTTPException(status_code=401, detail="User not found")
    
    prefs = user_data.get("preferences", {})
    if isinstance(prefs, dict):
        preferences = UserPreferences(**prefs)
    else:
        preferences = UserPreferences()
    
    return User(
        id=user_data["id"],
        email=user_data["email"],
        name=user_data["name"],
        plan=user_data.get("plan", "free"),
        avatar_url=user_data.get("avatar_url"),
        preferences=preferences,
        created_at=datetime.fromisoformat(user_data["created_at"])
    )


async def get_current_user_optional(token: Optional[str] = Depends(oauth2_scheme)) -> Optional[User]:
    """Optional auth - returns None if not authenticated."""
    if not token:
        return None
    try:
        return await get_current_user(token)
    except HTTPException:
        return None


@router.post("/register", response_model=Token)
async def register(user_data: UserCreate):
    existing = UserStorage.get_by_email(user_data.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user_data.password)
    user_id = UserStorage.create(
        email=user_data.email,
        name=user_data.name,
        hashed_password=hashed_password
    )
    
    access_token = create_access_token(data={"sub": user_id})
    refresh_token = create_refresh_token(data={"sub": user_id})
    
    user = User(
        id=user_id,
        email=user_data.email,
        name=user_data.name,
        created_at=datetime.utcnow()
    )
    
    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        user=user
    )


@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user_data = UserStorage.get_by_email(form_data.username)
    
    if not user_data or not verify_password(form_data.password, user_data["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": user_data["id"]})
    refresh_token = create_refresh_token(data={"sub": user_data["id"]})
    
    prefs = user_data.get("preferences", {})
    if isinstance(prefs, dict):
        preferences = UserPreferences(**prefs)
    else:
        preferences = UserPreferences()
    
    user = User(
        id=user_data["id"],
        email=user_data["email"],
        name=user_data["name"],
        plan=user_data.get("plan", "free"),
        avatar_url=user_data.get("avatar_url"),
        preferences=preferences,
        created_at=datetime.fromisoformat(user_data["created_at"])
    )
    
    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        user=user
    )


@router.post("/login/email", response_model=Token)
async def login_with_email(login_data: LoginRequest):
    """Login with email and password (JSON body)."""
    user_data = UserStorage.get_by_email(login_data.email)
    
    if not user_data or not verify_password(login_data.password, user_data["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    
    access_token = create_access_token(data={"sub": user_data["id"]})
    refresh_token = create_refresh_token(data={"sub": user_data["id"]})
    
    prefs = user_data.get("preferences", {})
    if isinstance(prefs, dict):
        preferences = UserPreferences(**prefs)
    else:
        preferences = UserPreferences()
    
    user = User(
        id=user_data["id"],
        email=user_data["email"],
        name=user_data["name"],
        plan=user_data.get("plan", "free"),
        avatar_url=user_data.get("avatar_url"),
        preferences=preferences,
        created_at=datetime.fromisoformat(user_data["created_at"])
    )
    
    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        user=user
    )


@router.post("/refresh", response_model=Token)
async def refresh_token_endpoint(refresh_token: str = Depends(oauth2_scheme)):
    """Refresh access token using refresh token."""
    payload = decode_token(refresh_token)
    if not payload.user_id:
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    
    user_data = UserStorage.get_by_id(payload.user_id)
    if not user_data:
        raise HTTPException(status_code=401, detail="User not found")
    
    new_access_token = create_access_token(data={"sub": user_data["id"]})
    new_refresh_token = create_refresh_token(data={"sub": user_data["id"]})
    
    prefs = user_data.get("preferences", {})
    if isinstance(prefs, dict):
        preferences = UserPreferences(**prefs)
    else:
        preferences = UserPreferences()
    
    user = User(
        id=user_data["id"],
        email=user_data["email"],
        name=user_data["name"],
        plan=user_data.get("plan", "free"),
        avatar_url=user_data.get("avatar_url"),
        preferences=preferences,
        created_at=datetime.fromisoformat(user_data["created_at"])
    )
    
    return Token(
        access_token=new_access_token,
        refresh_token=new_refresh_token,
        user=user
    )


@router.get("/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=User)
async def update_me(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user)
):
    """Update current user profile."""
    update_data = {}
    
    if user_update.name is not None:
        update_data["name"] = user_update.name
    if user_update.avatar_url is not None:
        update_data["avatar_url"] = user_update.avatar_url
    if user_update.preferences is not None:
        update_data["preferences"] = user_update.preferences.model_dump()
    
    if update_data:
        UserStorage.update(current_user.id, **update_data)
    
    updated_user = UserStorage.get_by_id(current_user.id)
    prefs = updated_user.get("preferences", {})
    if isinstance(prefs, dict):
        preferences = UserPreferences(**prefs)
    else:
        preferences = UserPreferences()
    
    return User(
        id=updated_user["id"],
        email=updated_user["email"],
        name=updated_user["name"],
        plan=updated_user.get("plan", "free"),
        avatar_url=updated_user.get("avatar_url"),
        preferences=preferences,
        created_at=datetime.fromisoformat(updated_user["created_at"])
    )


@router.post("/logout")
async def logout():
    """Logout endpoint (client should discard tokens)."""
    return {"message": "Successfully logged out"}


@router.post("/change-password")
async def change_password(
    old_password: str,
    new_password: str,
    current_user: User = Depends(get_current_user)
):
    """Change user password."""
    user_data = UserStorage.get_by_id(current_user.id)
    
    if not verify_password(old_password, user_data["hashed_password"]):
        raise HTTPException(status_code=400, detail="Incorrect current password")
    
    hashed_password = get_password_hash(new_password)
    UserStorage.update_password(current_user.id, hashed_password)
    
    return {"message": "Password changed successfully"}


@router.post("/forgot-password")
async def forgot_password(email: EmailStr):
    """Request password reset (stub - would send email in production)."""
    user = UserStorage.get_by_email(email)
    if not user:
        return {"message": "If the email exists, a reset link has been sent"}
    
    return {"message": "If the email exists, a reset link has been sent"}


@router.post("/reset-password")
async def reset_password(token: str, new_password: str):
    """Reset password with token (stub - requires email token verification)."""
    token_data = decode_token(token)
    user_id = token_data.user_id
    
    if not user_id:
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    
    hashed_password = get_password_hash(new_password)
    UserStorage.update_password(user_id, hashed_password)
    
    return {"message": "Password reset successfully"}
