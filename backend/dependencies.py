# dependencies.py

from fastapi import Depends, Request, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from database import SessionLocal
from utils.jwt_handler import verify_access_token  # your own helper for JWT decoding
import models
# ───────────────────────────────────────────
# OAuth2 scheme (single login endpoint for all roles)
# ───────────────────────────────────────────
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")
  # unified login path

# ───────────────────────────────────────────
# Database Dependency
# ───────────────────────────────────────────
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ───────────────────────────────────────────
# Get Current User's Payload from JWT
# ───────────────────────────────────────────

def get_current_user_payload(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> models.Entity:
    try:
        payload = verify_access_token(token)
        user_id: int = payload.get("id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")

        user = db.query(models.Entity).filter(models.Entity.id == user_id).first()
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

# ───────────────────────────────────────────
# Get Current Superadmin
# ───────────────────────────────────────────
def get_current_superadmin(payload: dict = Depends(get_current_user_payload)):
    if payload.get("role") != "superadmin":
        raise HTTPException(status_code=403, detail="Only superadmins can access this route")
    return payload

# ───────────────────────────────────────────
# Get Current Org ID (Organization User)
# ───────────────────────────────────────────
def get_current_org_id(payload: dict = Depends(get_current_user_payload)) -> int:
    if payload.get("role") != "organization":
        raise HTTPException(status_code=403, detail="Only organization role can access this route")
    org_id = payload.get("org_id")
    if not org_id:
        raise HTTPException(status_code=401, detail="org_id missing from token")
    return org_id

