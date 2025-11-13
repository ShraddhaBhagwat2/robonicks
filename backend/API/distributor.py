from fastapi import APIRouter,Depends,HTTPException,status
from sqlalchemy.orm import Session
from database import SessionLocal
import models
import Schemas
from utils.Auth import hash_password
from dependencies import get_current_user_payload
from dependencies import get_db
import os



router = APIRouter(prefix="/dis",tags=["Distributor"])
QR_DIR = "qr_codes"
os.makedirs(QR_DIR, exist_ok=True)
@router.post("/dist")
def create_distributor(
    distributor: Schemas.DistributorCreate,
    db: Session = Depends(get_db),
    current_user: models.Entity = Depends(get_current_user_payload)
):
    if current_user.role != "superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only superadmin can create distributors"
        )

    # Check if email exists
    existing = db.query(models.Entity).filter(models.Entity.email == distributor.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Distributor with this email already exists")

    # Create Entity
    new_entity = models.Entity(
        type="distributor",
        role="distributor",
        name=distributor.name,
        email=distributor.email,
        password=hash_password(distributor.password),
        parent_id=current_user.id,
        mobile=distributor.mobile,
        address1=distributor.address1,
        address2=distributor.address2,
        address3=distributor.address3,
        address4=distributor.address4,
        pin=distributor.pin
    )

    db.add(new_entity)
    db.commit()
    db.refresh(new_entity)

    # Create Distributor record (auto-generates code via after_insert)
    new_distributor = models.Distributor(
        username=distributor.name,
        dist_id=new_entity.id
    )
    db.add(new_distributor)
    db.commit()
    db.refresh(new_distributor)

    return {
        "message": "Distributor created",
        "id": new_entity.id,
        "code": new_distributor.code  # auto-generated D0001, D0002...
    }



@router.get("/dist/{distributor_code}")
def get_distributor_by_code(
    distributor_code: str,
    db: Session = Depends(get_db),
    current_user: models.Entity = Depends(get_current_user_payload)
):
    if current_user.role != "superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only superadmin can access distributor data"
        )

    # Find distributor by code
    db_distributor_record = db.query(models.Distributor).filter(
        models.Distributor.code == distributor_code
    ).first()

    if not db_distributor_record:
        raise HTTPException(status_code=404, detail="Distributor not found")

    # Get entity details using the dist_id from Distributor table
    db_distributor = db.query(models.Entity).filter(
        models.Entity.id == db_distributor_record.dist_id  # Fixed variable name
    ).first()

    if not db_distributor:
        raise HTTPException(status_code=404, detail="Distributor entity not found")

    return {
        "id": db_distributor.id,
        "name": db_distributor.name,
        "email": db_distributor.email,
        "mobile": db_distributor.mobile,
        "address1": db_distributor.address1,
        "address2": db_distributor.address2,
        "address3": db_distributor.address3,
        "address4": db_distributor.address4,
        "pin": db_distributor.pin,
        "code": distributor_code
    }

@router.put("/dist/{distributor_code}")
def update_distributor(
    distributor_code: str,
    distributor: Schemas.DistributorCreate,
    db: Session = Depends(get_db),
    current_user: models.Entity = Depends(get_current_user_payload)
):
    if current_user.role != "superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only superadmin can update distributors"
        )

    # First find the distributor by code to get the entity ID
    db_distributor_record = db.query(models.Distributor).filter(
        models.Distributor.code == distributor_code
    ).first()

    if not db_distributor_record:
        raise HTTPException(status_code=404, detail="Distributor not found")

    # Now find the entity using the dist_id from Distributor table
    db_distributor = db.query(models.Entity).filter(
        models.Entity.id == db_distributor_record.dist_id,  # Fixed variable name
        models.Entity.type == "distributor"
    ).first()

    if not db_distributor:
        raise HTTPException(status_code=404, detail="Distributor entity not found")

    # Update fields
    db_distributor.name = distributor.name
    db_distributor.email = distributor.email
    if distributor.password:  # Only update password if provided
        db_distributor.password = hash_password(distributor.password)
    db_distributor.mobile = distributor.mobile
    db_distributor.address1 = distributor.address1
    db_distributor.address2 = distributor.address2
    db_distributor.address3 = distributor.address3
    db_distributor.address4 = distributor.address4
    db_distributor.pin = distributor.pin
    
    db.commit()
    db.refresh(db_distributor)

    return {"message": "Distributor updated", "id": db_distributor.id, "code": distributor_code}

@router.delete("/dist/del/{distributor_code}")
def delete_distributor(
    distributor_code: str,  # Changed to use code instead of ID
    db: Session = Depends(get_db),
    current_user: models.Entity = Depends(get_current_user_payload)
):
    if current_user.role != "superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only super admin can delete distributors"
        )
    
    # First find the distributor by code to get the entity ID
    db_distributor_record = db.query(models.Distributor).filter(
        models.Distributor.code == distributor_code
    ).first()

    if not db_distributor_record:
        raise HTTPException(status_code=404, detail="Distributor not found")

    # Now find and delete the entity
    db_distributor = db.query(models.Entity).filter(
        models.Entity.id == db_distributor_record.dist_id,
        models.Entity.type == "distributor"
    ).first()

    if not db_distributor:
        raise HTTPException(status_code=404, detail="Distributor not found")
    
    # Also delete the distributor record
    db.delete(db_distributor_record)
    db.delete(db_distributor)
    db.commit()

    return {"message": "Distributor Deleted"}

# Add this endpoint to get all distributors for the list
@router.get("/distributors")
def get_all_distributors(
    db: Session = Depends(get_db),
    current_user: models.Entity = Depends(get_current_user_payload)
):
    if current_user.role != "superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only superadmin can access distributor data"
        )

    # Join Distributor and Entity tables to get all distributor data
    distributors = db.query(
        models.Distributor.code,
        models.Entity.id,
        models.Entity.name,
        models.Entity.email,
        models.Entity.mobile,
        models.Entity.address1,
        models.Entity.address2,
        models.Entity.address3,
        models.Entity.address4,
        models.Entity.pin
    ).join(
        models.Entity, 
        models.Entity.id == models.Distributor.dist_id
    ).filter(
        models.Entity.type == "distributor"
    ).all()

    return [
        {
            "id": dist.id,
            "code": dist.code,
            "name": dist.name,
            "email": dist.email,
            "mobile": dist.mobile,
            "address1": dist.address1,
            "address2": dist.address2,
            "address3": dist.address3,
            "address4": dist.address4,
            "pin": dist.pin
        }
        for dist in distributors
    ]

@router.get("/dist/name/{distributor_name}")
def get_distributor_by_name(
    distributor_name: str,
    db: Session = Depends(get_db),
    current_user: models.Entity = Depends(get_current_user_payload)
):
    if current_user.role != "superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only superadmin can access distributor data"
        )
    
    # Trim the distributor_name to handle leading/trailing spaces
    search_name = distributor_name.strip()
    
    if not search_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Distributor name cannot be empty"
        )
    
    distributors = db.query(
        models.Distributor.code,
        models.Entity.id,
        models.Entity.name,
        models.Entity.email,
        models.Entity.mobile,
        models.Entity.address1,
        models.Entity.address2,
        models.Entity.address3,
        models.Entity.address4,
        models.Entity.pin
    ).join(
        models.Entity,
        models.Entity.id == models.Distributor.dist_id
    ).filter(
        models.Entity.type == "distributor",
        models.Entity.name.ilike(f"%{search_name}%")
    ).all()
    
    if not distributors:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No distributor found with name containing '{search_name}'"
        )
    
    return [
        {
            "id": dist.id,
            "code": dist.code,
            "name": dist.name,
            "email": dist.email,
            "mobile": dist.mobile,
            "address1": dist.address1,
            "address2": dist.address2,
            "address3": dist.address3,
            "address4": dist.address4,
            "pin": dist.pin
        }
        for dist in distributors
    ]

from fastapi.responses import FileResponse

@router.get("/label/{transaction_id}")
def get_label(transaction_id: int, db: Session = Depends(get_db)):
    label = db.query(models.StockLabel).filter(models.StockLabel.transaction_id == transaction_id).first()
    if not label:
        raise HTTPException(status_code=404, detail="Label not found")

    qr_path = os.path.join(QR_DIR, label.qr_filename)
    if not os.path.exists(qr_path):
        raise HTTPException(status_code=404, detail="QR image missing")

    return {
        "total_packs": label.total_packs,
        "distributor": f"{label.distributor_name} ({label.distributor_code})",
        "generated_on": label.generated_on.strftime("%d/%m/%Y"),
        "qr_url": f"/stock/qr/{label.id}"
    }


@router.get("/qr/{label_id}")
def get_qr(label_id: int, db: Session = Depends(get_db)):
    label = db.query(models.StockLabel).filter(models.StockLabel.id == label_id).first()
    if not label:
        raise HTTPException(status_code=404, detail="Label not found")

    qr_path = os.path.join(QR_DIR, label.qr_filename)
    if not os.path.exists(qr_path):
        raise HTTPException(status_code=404, detail="QR image missing")

    return FileResponse(qr_path)

