from fastapi import APIRouter,Depends,HTTPException,status
from sqlalchemy.orm import Session
from database import SessionLocal
import models
import Schemas
from utils.Auth import hash_password
from dependencies import get_current_user_payload
from dependencies import get_db

router = APIRouter(prefix="/dis",tags=["Distributor"])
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



@router.put("/dist/{distributor_id}")
def update_distributor(
    distributor_id: int,
    distributor: Schemas.DistributorCreate,
    db: Session = Depends(get_db),
    current_user: models.Entity = Depends(get_current_user_payload)
):
    if current_user.role != "superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only superadmin can update distributors"
        )

    db_distributor = db.query(models.Entity).filter(
        models.Entity.id == distributor_id,
        models.Entity.type == "distributor"
    ).first()

    if not db_distributor:
        raise HTTPException(status_code=404, detail="Distributor not found")

    db_distributor.name = distributor.name
    db_distributor.email = distributor.email
    db_distributor.password = hash_password(distributor.password)
    db_distributor.mobile = distributor.mobile
    db_distributor.address1 = distributor.address1
    db_distributor.address2 = distributor.address2
    db_distributor.address3 = distributor.address3
    db_distributor.address4 = distributor.address4
    db_distributor.code = distributor.code
    db_distributor.pin = distributor.pin
    db.commit()
    db.refresh(db_distributor)

    return {"message": "Distributor updated", "id": db_distributor.id}
@router.delete("dist/del/{distributor_id}")
def delete_distributor(
    distributor_id:int,
    db:Session=Depends(get_db),
    current_user:models.Entity=Depends(get_current_user_payload)
):
    if current_user.role!="superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only super admin can delete distributors"
        )
    db_distributor = db.query(models.Entity).filter(
        models.Entity.id==distributor_id,
        models.Entity.type == "distributor"
    ).first()

    if not db_distributor:
        raise HTTPException(status_code=404,detail="Distributor not found")
    db.delete(db_distributor)
    db.commit()

    return {"message":"Distributor Deleted"}