from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import SessionLocal  # <--- CHANGED: Import SessionLocal, not get_db
from models import Entity, StockLog
from datetime import datetime
import random
router = APIRouter(prefix="/api")

# --- ADDED THIS HELPER FUNCTION HERE ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- 1. LAB SUMMARY ENDPOINT ---
# --- REPLACE THIS FUNCTION IN analytics.py ---

# --- REPLACE THIS FUNCTION IN analytics.py ---

@router.get("/labs/summary")
def get_labs_summary(db: Session = Depends(get_db)):
    labs = db.query(Entity).all() 
    
    summary_data = []
    for lab in labs:
        # Create safe values for math
        s_open = 120  # Replace with real DB logic later
        s_pack = 50
        avg = 15
        negs = 2
        
        summary_data.append({
            # --- IDENTIFIERS (React wants labId, labName, labCode) ---
            "labId": lab.id,
            "labName": lab.name,
            "labCode": getattr(lab, "code", f"LAB{lab.id:03d}"), # Fallback if no code
            "state": getattr(lab, "state", "Maharashtra"),
            "region": "West", # React expects a region

            # --- STOCK NUMBERS (React wants stockOpen, stockPack) ---
            "stockOpen": s_open,
            "stockPack": s_pack,
            "average": avg,
            "negatives": negs,
            
            # --- STATUS & PATTERNS ---
            "status": "Optimal" if s_open > 100 else "Low",
            "consumptionPattern": "High",
            "consumptionTrend": "up",
            "trendPercentage": 12,
            
            # --- TIMESTAMPS ---
            "lastUpdated": datetime.now().isoformat()
        })
    
    return summary_data

# --- 2. CONSUMPTION PATTERN ENDPOINT ---
@router.get("/consumption/pattern")
def get_consumption_pattern(db: Session = Depends(get_db)):
    # The Dashboard expects an object with 'high', 'medium', 'low' keys
    # based on this line: consumptionData?.pattern?.high
    return {
        "high": 5,
        "medium": 3,
        "low": 2
    }

@router.get("/consumption/statewise")
def get_consumption_statewise(db: Session = Depends(get_db)):
    # The Dashboard expects a single NUMBER (count of states)
    # based on this line: {consumptionData?.statewise || uniqueStates.length}
    # It crashed because we sent a List of Objects before.
    return 4  # e.g., 4 Active States

@router.get("/consumption/labwise")
def get_consumption_labwise(db: Session = Depends(get_db)):
    # The Dashboard expects a single NUMBER (count of labs)
    return 10 # e.g., 10 Active Labs