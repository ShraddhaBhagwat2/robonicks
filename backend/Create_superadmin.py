from sqlalchemy.orm import Session
from database import SessionLocal
import models
from utils.Auth import hash_password
from config import settings

def create_superadmin():
    db: Session = SessionLocal()

    existing = db.query(models.Entity).filter(models.Entity.role == "superadmin").first()
    if existing:
        print("Superadmin already exists.")
        return

    superadmin = models.Entity(
        type="owner",          # 👈 now allowed
        code="OWNER001",       # unique firm code
        name="Firm Owner",
        email=settings.SUPERADMIN_EMAIL,
        password=hash_password(settings.SUPERADMIN_PASSWORD),
        role="superadmin",
        parent_id=None,        # top-level
        mobile=None,
        address1=None,
        address2=None,
        address3=None,
        address4=None,
        pin=None,
    )

    db.add(superadmin)
    db.commit()
    print("✅ Superadmin (Owner) created!")

if __name__ == "__main__":
    create_superadmin()
