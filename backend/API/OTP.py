from fastapi import BackgroundTasks, APIRouter, HTTPException, Depends
from datetime import datetime, timedelta, timezone
import smtplib, random, string
from email.mime.text import MIMEText
import models
import Schemas
from dependencies import get_db
from sqlalchemy.orm import Session

router = APIRouter(prefix="/otp", tags=["Otp-Generation"])

# SMTP Config
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587
EMAIL_ADDRESS = "ris.mis.rt22@dypatil.edu"
EMAIL_PASSWORD = "vxku tedq bcfe dazm"


def generate_otp(length: int = 6) -> str:
    return ''.join(random.choices(string.digits, k=length))


def send_email(recipient: str, otp: str):
    msg = MIMEText(f"Your OTP code is: {otp}\n\nIt is valid for 5 minutes.")
    msg["Subject"] = "Your OTP Code"
    msg["From"] = EMAIL_ADDRESS
    msg["To"] = recipient

    with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
        server.starttls()
        server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
        server.send_message(msg)


@router.post("/generate-otp", response_model=Schemas.GenerateOtpResponse)
def generate_distributor_otp(
    request: Schemas.GenerateOtpRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    distributor = (
        db.query(models.Distributor)
        .join(models.Distributor.dist)
        .filter(
            models.Distributor.username == request.name,
            models.Distributor.code == request.code,
        )
        .first()
    )

    if not distributor:
        raise HTTPException(status_code=404, detail="Distributor not found")

    otp_value = generate_otp()
    now_utc = datetime.now(timezone.utc)
    expires_at = now_utc + timedelta(minutes=5)

    otp_entry = models.Otp(
        dist_id=distributor.id,
        otp=otp_value,
        expires_at=expires_at,
        status=models.OTPStatus.active  # ensure OTP is active initially
    )
    db.add(otp_entry)
    db.commit()

    background_tasks.add_task(send_email, distributor.dist.email, otp_value)

    return {"message": "OTP sent to distributor email", "valid_for": "5 minutes"}


@router.post("/verify-post", response_model=Schemas.VerifyOtpResponse)
def verify_distributor_otp(request: Schemas.VerifyOtpRequest, db: Session = Depends(get_db)):
    otp_record = (
        db.query(models.Otp)
        .join(models.Distributor)
        .filter(
            models.Distributor.code == request.code,
            models.Otp.otp == request.otp
        )
        .order_by(models.Otp.id.desc())
        .first()
    )

    if not otp_record:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    now_utc = datetime.now(timezone.utc)

    # Fix naive datetime from DB
    expires_at = otp_record.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    # Expired check
    if now_utc > expires_at:
        otp_record.status = models.OTPStatus.inactive
        db.commit()
        raise HTTPException(status_code=400, detail="OTP Expired")

    # Already used check
    if otp_record.status != models.OTPStatus.active:
        raise HTTPException(status_code=400, detail="OTP already used")

    # Mark OTP as used
    otp_record.status = models.OTPStatus.inactive
    db.commit()

    return {"message": "OTP verified Successfully", "valid_for": "0 minutes"}
