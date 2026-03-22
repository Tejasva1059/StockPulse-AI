"""
Authentication routes for StockPulse AI API.
"""
from fastapi import APIRouter, Depends

from ..models.schemas import AuthRegisterInput, AuthLoginInput, AuthResponse, AuthUser
from ..services.auth import auth_service, get_current_user, CurrentUser

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse)
async def register(payload: AuthRegisterInput):
    user = auth_service.register(payload.username, payload.password)
    token = auth_service.issue_token(user)
    return AuthResponse(access_token=token, user=AuthUser(user_id=user.user_id, username=user.username))


@router.post("/login", response_model=AuthResponse)
async def login(payload: AuthLoginInput):
    user = auth_service.login(payload.username, payload.password)
    token = auth_service.issue_token(user)
    return AuthResponse(access_token=token, user=AuthUser(user_id=user.user_id, username=user.username))


@router.get("/me", response_model=AuthUser)
async def me(user: CurrentUser = Depends(get_current_user)):
    return AuthUser(user_id=user.user_id, username=user.username)
