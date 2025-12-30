# File: API/sync_routes.py

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal
import models
from datetime import datetime
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/sync", tags=["Sync"])

# --- Database Dependency ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Schema ---
class TestResultSchema(BaseModel):
    sample_id: str
    test_name: str
    class Config:
        extra = "allow" 

# --- The Receiver Endpoint (UPDATED FIX) ---
@router.post("/test-result")
def receive_test_result(data: TestResultSchema, db: Session = Depends(get_db)):
    """
    Receives 'Midnight Dump' data from the Machine.
    """
    try:
        print(f"📥 Receiving Test Result for: {data.sample_id}")
        
        # 1. Convert data to dictionary
        result_data = data.dict()
        
        # ---------------------------------------------------------
        # 🔥 THE FIX: Convert String Time back to Python DateTime
        # ---------------------------------------------------------
        if "test_performed_at" in result_data:
            time_str = result_data["test_performed_at"]
            if isinstance(time_str, str) and time_str:
                try:
                    # Attempt to parse "2025-12-30 16:23:09.851078"
                    result_data["test_performed_at"] = datetime.fromisoformat(time_str)
                except ValueError:
                    # If format is weird, fallback to now() to prevent crash
                    print(f"⚠️ Date parse error for {time_str}, using now()")
                    result_data["test_performed_at"] = datetime.utcnow()

        # 2. Force Cloud Specific Fields
        result_data["synced"] = True
        result_data["created_at"] = datetime.utcnow() # Ensure this is a real object too

        # 3. Create Row & Save
        new_result = models.TestResult(**result_data)
        
        db.add(new_result)
        db.commit()
        
        return {"status": "success", "message": "Saved to Cloud"}

    except Exception as e:
        print(f"❌ Sync Error: {e}")
        # Return a 500 error so the machine knows to try again later
        raise HTTPException(status_code=500, detail=str(e))