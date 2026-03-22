"""
JWT-style token auth service with HMAC signing and SQLite-backed users.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import base64
import hashlib
import hmac
import json
import os
import secrets
from typing import Optional

from fastapi import Header, HTTPException

from .persistence import persistence_store


@dataclass
class CurrentUser:
    user_id: str
    username: str


class AuthService:
    def __init__(self) -> None:
        self._secret = os.getenv("AUTH_SECRET_KEY", "stockpulse-demo-secret-key")
        self._token_ttl_hours = int(os.getenv("AUTH_TOKEN_TTL_HOURS", "24"))

    def register(self, username: str, password: str) -> CurrentUser:
        cleaned_username = (username or "").strip().lower()
        if len(cleaned_username) < 3:
            raise HTTPException(status_code=400, detail="Username must be at least 3 characters")
        if len(password or "") < 6:
            raise HTTPException(status_code=400, detail="Password must be at least 6 characters")

        user_id = f"usr_{secrets.token_hex(8)}"
        password_hash = self._hash_password(password)

        created = persistence_store.create_user(user_id=user_id, username=cleaned_username, password_hash=password_hash)
        if not created:
            raise HTTPException(status_code=409, detail="Username already exists")

        return CurrentUser(user_id=user_id, username=cleaned_username)

    def login(self, username: str, password: str) -> CurrentUser:
        cleaned_username = (username or "").strip().lower()
        user = persistence_store.get_user_by_username(cleaned_username)
        if not user:
            raise HTTPException(status_code=401, detail="Invalid username or password")

        password_hash = self._hash_password(password)
        if not hmac.compare_digest(password_hash, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid username or password")

        return CurrentUser(user_id=user["user_id"], username=user["username"])

    def issue_token(self, user: CurrentUser) -> str:
        payload = {
            "sub": user.user_id,
            "username": user.username,
            "exp": int((datetime.now(timezone.utc) + timedelta(hours=self._token_ttl_hours)).timestamp()),
        }
        body = self._encode_json(payload)
        sig = self._sign(body)
        return f"{body}.{sig}"

    def decode_token(self, token: str) -> CurrentUser:
        if not token or "." not in token:
            raise HTTPException(status_code=401, detail="Invalid token")

        body, signature = token.split(".", 1)
        expected = self._sign(body)
        if not hmac.compare_digest(signature, expected):
            raise HTTPException(status_code=401, detail="Invalid token signature")

        payload = self._decode_json(body)
        exp = int(payload.get("exp", 0))
        now_ts = int(datetime.now(timezone.utc).timestamp())
        if exp <= now_ts:
            raise HTTPException(status_code=401, detail="Token expired")

        user_id = str(payload.get("sub", "")).strip()
        username = str(payload.get("username", "")).strip()
        if not user_id or not username:
            raise HTTPException(status_code=401, detail="Invalid token payload")

        return CurrentUser(user_id=user_id, username=username)

    def _hash_password(self, password: str) -> str:
        salted = f"{self._secret}:{password}".encode("utf-8")
        return hashlib.sha256(salted).hexdigest()

    def _sign(self, body: str) -> str:
        digest = hmac.new(self._secret.encode("utf-8"), body.encode("utf-8"), hashlib.sha256).digest()
        return base64.urlsafe_b64encode(digest).decode("utf-8").rstrip("=")

    def _encode_json(self, payload: dict) -> str:
        raw = json.dumps(payload, separators=(",", ":")).encode("utf-8")
        return base64.urlsafe_b64encode(raw).decode("utf-8").rstrip("=")

    def _decode_json(self, body: str) -> dict:
        padding = "=" * (-len(body) % 4)
        decoded = base64.urlsafe_b64decode((body + padding).encode("utf-8"))
        return json.loads(decoded.decode("utf-8"))


async def get_optional_current_user(authorization: Optional[str] = Header(default=None)) -> CurrentUser:
    if not authorization or not authorization.lower().startswith("bearer "):
        return CurrentUser(user_id="demo-user", username="demo")

    token = authorization.split(" ", 1)[1].strip()
    return auth_service.decode_token(token)


async def get_current_user(authorization: Optional[str] = Header(default=None)) -> CurrentUser:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")

    token = authorization.split(" ", 1)[1].strip()
    return auth_service.decode_token(token)


auth_service = AuthService()
