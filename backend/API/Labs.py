from fastapi import APIRouter,Depends,HTTPException,status
from sqlalchemy.orm import Session
import models
import Schemas
from dependencies import get_current_user_payload,get_db
from utils.Auth import hash_password
router = APIRouter(prefix="/labs",tags=["Labs"])

@router.post("/crt")
@router.post("/crt")
def create_lab(lab: Schemas.LabCreate, db: Session = Depends(get_db)):

    # Create lab
    new_lab = models.Entity(
        type="lab",
        role="lab",
        name=lab.name,
        email=lab.email,
        mobile=lab.mobile,
        address1=lab.address1,
        address2=lab.address2,
        city=lab.city,       # New
        state=lab.state,     # New
        country=lab.country,
        pin=lab.pin,
    )
    db.add(new_lab)
    db.commit()
    db.refresh(new_lab)

    # Create machine
    machine = models.Machine(
        lab_id=new_lab.id,
        distributor_code=lab.code
    )
    db.add(machine)
    db.commit()
    db.refresh(machine)

    return {
        "lab_id": new_lab.id,
        "machine_id": machine.machine_id   # ✅ THIS IS IMPORTANT
    }




@router.put("/upt/{lab_id}")
def update_lab(
    lab_id: int,
    lab: Schemas.LabCreate,
    db: Session = Depends(get_db),
    current_user: models.Entity = Depends(get_current_user_payload)
):
    if current_user.role != "superadmin":
        raise HTTPException(status_code=403, detail="Only distributors can update labs")

    db_lab = db.query(models.Entity).filter(
        models.Entity.id == lab_id,
        models.Entity.type == "lab",
        models.Entity.parent_id == current_user.id  # only own labs
    ).first()

    if not db_lab:
        raise HTTPException(status_code=404, detail="Lab not found")

    db_lab.name = lab.name
    db_lab.email = lab.email
    db_lab.password = hash_password(lab.password)
    db_lab.mobile = lab.mobile
    db_lab.address1 = lab.address1
    db_lab.address2 = lab.address2
    db_lab.city = lab.city
    db_lab.state = lab.state
    db_lab.country = lab.country
    db_lab.pin = lab.pin
    db_lab.code = lab.code

    db.commit()
    db.refresh(db_lab)

    return {"message": "Lab updated", "id": db_lab.id}

@router.delete("/del/{lab_id}")
def delete_lab(
    lab_id:int,
    db:Session=Depends(get_db),
    current_user:models.Entity=Depends(get_current_user_payload)
):
    if current_user.role!="superadmin":
        raise HTTPException(status_code=403,detail="Only distributor can delete labs")
    db_lab = db.query(models.Entity).filter(
        models.Entity.id == lab_id,
        models.Entity.type == "lab",
        models.Entity.parent_id == current_user.id
    ).first()
    if not db_lab:
        raise HTTPException(status_code=404,details="labs not found")
    db.delete(db_lab)
    db.commit()

    return {"message":"Lab deleted"}


@router.get("/get-lab")
def get_all(
    db:Session=Depends(get_db),
    current_user:models.Entity = Depends(get_current_user_payload)
):
    if current_user.role!="superadmin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,detail="Only Superadmin can fetch the lab names")
    
    labs=(
        db.query(
            models.Entity.id.label("lab_id"),
            models.Entity.name.label("lab_name"),
            models.BatchAssignment.lab_address,
            models.LocalStockSnapshot.stock_json,
            models.LocalStockSnapshot.average_consumption,
            models.Consumption.negative
        )
        .join(
            models.BatchAssignment,
            models.BatchAssignment.lab_address == models.Entity.address4,
            isouter=True
        )
        .join(
            models.LocalStockSnapshot,
            isouter=True
            
        )
        .join(
            models.Consumption,
            isouter=True
        )
        .filter(models.Entity.type=="lab")
        ,all()
    )
    return labs