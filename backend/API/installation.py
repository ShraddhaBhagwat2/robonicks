from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import uuid
import models
import random
import datetime
from utils.email_utils import send_installation_email

router = APIRouter(prefix="/api/install", tags=["Installation"])

# ==========================================
# 1. ADMIN API: Register Lab
# ==========================================
@router.post("/admin/register-lab")
def register_lab_admin(payload: dict, db: Session = Depends(get_db)):
    lab_name = payload.get('lab_name')
    dist_code = payload.get('distributor_code')
    
    # 1. Check if Lab Name exists in Registry
    # Use ILIKE for case-insensitive check if using Postgres, otherwise standard check
    if db.query(models.MachineRegistry).filter(models.MachineRegistry.lab_name == lab_name).first():
        raise HTTPException(status_code=400, detail="Lab Name already registered")

    # 2. Create 'WAITING' Registry Entry
    temp_placeholder_id = f"WAITING-{uuid.uuid4().hex[:8].upper()}"
    
    new_registry = models.MachineRegistry(
        machine_code=temp_placeholder_id, 
        distributor_code=dist_code,
        lab_name=lab_name,
        status="INACTIVE"
    )
    db.add(new_registry)

    # 3. Create Entity (User Account) IMMEDIATELY
    existing_entity = db.query(models.Entity).filter(models.Entity.name == lab_name).first()
    
    if not existing_entity:
        new_entity = models.Entity(
            type="lab",
            role="lab_admin",
            name=lab_name,
            email=payload.get("email"),
            mobile=payload.get("mobile"),
            address1=payload.get("address"),
            city=payload.get("city"),
            state=payload.get("state"),
            country=payload.get("country"),
            pin=payload.get("pin"), 
            stock_packs=0,
            stock_tests=0
        )
        db.add(new_entity)

    db.commit()
    return {"status": "success", "message": "Lab Registered (Registry + Entity Created)."}

# ==========================================
# 2. ADMIN API: Get All Labs
# ==========================================
@router.get("/admin/labs")
def get_all_labs(db: Session = Depends(get_db)):
    results = []
    registries = db.query(models.MachineRegistry).all()
    
    for reg in registries:
        entity = db.query(models.Entity).filter(
            models.Entity.name == reg.lab_name, 
            models.Entity.type == 'lab'
        ).first()
        
        display_id = "Pending..." if "WAITING-" in reg.machine_code else reg.machine_code
        
        results.append({
            "id": reg.id,
            "machine_id": display_id, 
            "lab_name": reg.lab_name,
            "distributor_code": reg.distributor_code,
            "email": entity.email if entity else "N/A",
            "mobile": str(entity.mobile) if entity and entity.mobile else "N/A",
            "address": entity.address1 if entity else "",
            "city": entity.city if entity else "",
            "state": entity.state if entity else "",
            "pin": str(entity.pin) if entity else "",
            "status": "PENDING" if "WAITING-" in reg.machine_code else "ACTIVE"
        })
    return results

# ==========================================
# 3. ADMIN API: Update Lab
# ==========================================
@router.put("/admin/lab/{lab_id}")
def update_lab(lab_id: int, payload: dict, db: Session = Depends(get_db)):
    entry = db.query(models.MachineRegistry).filter(models.MachineRegistry.id == lab_id).first()
    if not entry: raise HTTPException(status_code=404, detail="Lab not found")
    
    old_name = entry.lab_name
    new_name = payload.get("lab_name")
    
    # Update Registry
    entry.lab_name = new_name
    entry.distributor_code = payload.get("distributor_code")
    
    # Update Entity
    entity = db.query(models.Entity).filter(models.Entity.name == old_name).first()
    if entity:
        entity.name = new_name
        entity.email = payload.get("email")
        entity.mobile = payload.get("mobile")
        entity.address1 = payload.get("address")
        entity.city = payload.get("city")
        entity.state = payload.get("state")
        entity.country = payload.get("country")
        entity.pin = payload.get("pin")
    
    db.commit()
    return {"status": "success", "message": "Lab Details Updated"}

# ==========================================
# 4. ADMIN API: Delete Lab
# ==========================================
@router.delete("/admin/lab/{lab_id}")
def delete_lab(lab_id: int, db: Session = Depends(get_db)):
    entry = db.query(models.MachineRegistry).filter(models.MachineRegistry.id == lab_id).first()
    if not entry: raise HTTPException(status_code=404, detail="Lab not found")
    
    lab_entity = db.query(models.Entity).filter(models.Entity.name == entry.lab_name).first()
    if lab_entity: db.delete(lab_entity)
    
    db.delete(entry)
    db.commit()
    return {"status": "success", "message": "Lab deleted"}


# ==========================================
# 5. MACHINE: Request OTP
# ==========================================
@router.post("/request-otp")
def request_otp(payload: dict, db: Session = Depends(get_db)):
    # 1. Clean input
    lab_name = payload.get("lab_name", "").strip()
    dist_code = payload.get("distributor_code", "").strip()

    print(f"\n🛑 DEBUG START: Request OTP 🛑")
    print(f"👉 Payload Received: Lab='{lab_name}' | Dist='{dist_code}'")

    # 2. Lookup by LAB NAME (Since Machine ID is duplicated/waiting)
    entry = db.query(models.MachineRegistry).filter(
        models.MachineRegistry.lab_name == lab_name,
        models.MachineRegistry.distributor_code == dist_code
    ).first()

    if not entry:
        print(f"❌ ERROR: No matching row found in DB.")
        raise HTTPException(status_code=404, detail="Lab Name or Distributor Code mismatch.")

    if entry.status == "ACTIVE":
        print(f"❌ ERROR: Machine already active.")
        raise HTTPException(status_code=400, detail="Machine already installed.")

    # 3. Success
    print(f"✅ SUCCESS: Match found. Generating OTP...")
    otp = str(random.randint(1000, 9999))
    entry.otp = otp 
    db.commit()

    # Send Email
    dist_record = db.query(models.Distributor).filter(models.Distributor.code == dist_code).first()
    if dist_record:
        dist_entity = db.query(models.Entity).filter(models.Entity.id == dist_record.dist_id).first()
        send_installation_email(
            to_email=dist_entity.email,
            distributor_name=dist_entity.name,
            lab_name=entry.lab_name,
            machine_id=payload.get("machine_code"),
            otp=otp
        )

    return {"status": "success", "message": "OTP Sent"}


# ==========================================
# 6. MACHINE: Verify OTP
# ==========================================
@router.post("/verify-otp")
def verify_otp(payload: dict, db: Session = Depends(get_db)):
    # 🔥 FIXED: Look up by LAB NAME, not machine_code (which is still WAITING-...)
    lab_name = payload.get("lab_name")
    otp = payload.get("otp")

    entry = db.query(models.MachineRegistry).filter(models.MachineRegistry.lab_name == lab_name).first()
    
    if not entry:
        raise HTTPException(status_code=404, detail="Lab Registry not found")
    
    if entry.otp != otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    return {"status": "success", "message": "OTP Verified"}


# ==========================================
# 7. MACHINE: Activate (The Swap)
# ==========================================
@router.post("/activate-status")
def activate_status(payload: dict, db: Session = Depends(get_db)):
    # 🔥 FIXED: Look up by LAB NAME
    lab_name = payload.get("lab_name")
    real_machine_code = payload.get("machine_code")
    
    entry = db.query(models.MachineRegistry).filter(models.MachineRegistry.lab_name == lab_name).first()
    
    if not entry: 
        raise HTTPException(status_code=404, detail="Lab not found")
    
    # 🔥 OVERWRITE the placeholder ID with the REAL ID
    entry.machine_code = real_machine_code
    entry.status = "ACTIVE"
    entry.otp = None 
    db.commit()
    
    return {"status": "success", "message": "Activated"}