from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from dependencies import get_db
from dependencies import get_current_user_payload
import models, Schemas
import qrcode
import os 
from datetime import datetime
from typing import List
import uuid
import json
from fastapi.responses import FileResponse
QR_DIR = "qr_codes"
os.makedirs(QR_DIR,exist_ok=True)
router = APIRouter(prefix="/qr",tags=["QR-CODE"])


@router.post("/generate-qr-codes")
def generate_qr_codes(
    request: Schemas.QRCodeGenerateRequest,
    db: Session = Depends(get_db),
    current_user: models.Entity = Depends(get_current_user_payload)
):
    if current_user.role != "superadmin":
        raise HTTPException(status_code=403, detail="Only superadmin allowed")

    try:
        # 1️⃣ Create batch
        batch = models.StockLabel(
            distributor_code=request.distributor_code,
            distributor_name=request.distributor_name,
            total_packs=request.total_packs,
            status="inactive"
        )

        db.add(batch)
        db.commit()
        db.refresh(batch)

        qr_data = []
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

        # 2️⃣ Create packs with SAME batch_id
        for i in range(1, request.total_packs + 1):
            payload = {
                "batchId": batch.batch_id,
                "batchPk": batch.id,
                "packNumber": i,
                "distributorCode": request.distributor_code
            }

            qr_json = json.dumps(payload)
            filename = f"{batch.batch_id}_PACK_{i}_{timestamp}.png"
            filepath = os.path.join(QR_DIR, filename)

            qr = qrcode.make(qr_json)
            qr.save(filepath)

            pack = models.StockPack(
                batch_pk=batch.id,
                batch_id=batch.batch_id,
                pack_number=i,
                qr_filename=filename,
                qr_payload=qr_json
            )
            db.add(pack)

            qr_data.append({
                "pack_number": i,
                "qr_image": filename
            })

        db.commit()

        return {
            "message": "QR codes generated successfully",
            "batch_id": batch.batch_id,
            "batch_pk": batch.id,
            "total_packs": batch.total_packs,
            "qr_codes": qr_data
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/activate-batch")
def activate_batch(
    batch_id: int,
    distributor_code: str,
    lab_address: str,
    db: Session = Depends(get_db),
    current_user: models.Entity = Depends(get_current_user_payload)
):
    if current_user.role != "superadmin":
        raise HTTPException(status_code=403, detail="Only superadmin can access")

    batch = db.query(models.StockLabel).filter(models.StockLabel.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")

    batch.status = "active"

    assignment = models.BatchAssignment(
        batch_id=batch_id,
        distributor_code=distributor_code,
        lab_address=lab_address
    )

    db.add(assignment)
    db.commit()

    return {
        "message": "Batch activated successfully",
        "active_batch": batch_id,
        "assigned_to": {
            "lab_address": lab_address,
            "distributor_code": distributor_code
        }
    }
