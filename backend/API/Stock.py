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


router = APIRouter(prefix="/stock", tags=["Stock Management"])
QR_DIR = "qr_codes"
os.makedirs(QR_DIR,exist_ok=True)

# 1. Superadmin → Create Stock Item (+ assign to superadmin balance)
@router.post("/items", response_model=Schemas.StockItemResponse)
def create_stock_item(
    item: Schemas.StockItemCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_payload)
):
    if current_user.role != "superadmin":
        raise HTTPException(status_code=403, detail="Only superadmin can create stock items")

    stock_item = models.StockItem(
        name=item.name,
        description=item.description,
        unit=item.unit,
        initial_quantity=item.initial_quantity,
        created_by=current_user.id
    )
    db.add(stock_item)
    db.commit()
    db.refresh(stock_item)

    # Give initial balance to superadmin
    balance = models.StockBalance(
        entity_id=current_user.id,
        stock_item_id=stock_item.id,
        quantity=item.initial_quantity
    )
    db.add(balance)

    # Log transaction (system credit to superadmin)
    transaction = models.StockTransaction(
        stock_item_id=stock_item.id,
        sender_id=None,  # system
        receiver_id=current_user.id,
        quantity=item.initial_quantity
    )
    db.add(transaction)

    db.commit()

    return stock_item


# 2 & 3. Distribute Stock (superadmin → distributor, distributor → lab)
@router.post("/distribute")
def distribute_stock(
    dist: Schemas.StockDistribute,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_payload)
):
    sender_id = current_user.id

    # Ensure stock item exists
    stock_item = db.query(models.StockItem).filter(models.StockItem.id == dist.stock_item_id).first()
    if not stock_item:
        raise HTTPException(status_code=404, detail="Stock item not found")

    # Deduct from sender balance (except if system)
    if current_user.role != "superadmin":
        sender_balance = db.query(models.StockBalance).filter(
            models.StockBalance.entity_id == sender_id,
            models.StockBalance.stock_item_id == dist.stock_item_id
        ).first()

        if not sender_balance or sender_balance.quantity < dist.quantity:
            raise HTTPException(status_code=400, detail="Not enough stock to distribute")

        sender_balance.quantity -= dist.quantity
        db.add(sender_balance)

    # Add to receiver balance
    receiver_balance = db.query(models.StockBalance).filter(
        models.StockBalance.entity_id == dist.receiver_id,
        models.StockBalance.stock_item_id == dist.stock_item_id
    ).first()

    if receiver_balance:
        receiver_balance.quantity += dist.quantity
    else:
        receiver_balance = models.StockBalance(
            entity_id=dist.receiver_id,
            stock_item_id=dist.stock_item_id,
            quantity=dist.quantity
        )
    db.add(receiver_balance)

    # Record transaction
    transaction = models.StockTransaction(
        stock_item_id=dist.stock_item_id,
        sender_id=sender_id if current_user.role != "superadmin" else None,
        receiver_id=dist.receiver_id,
        quantity=dist.quantity
    )
    db.add(transaction)

    db.commit()

    db.refresh(transaction)

    if current_user.role=="superadmin":
        distributor = db.query(models.User).filter(models.User.id==dist.receiver_id)

        if distributor:
            label_info ={
                "total_packs":dist.quantity,
                "distributor_name":distributor.name,
                "distributor_code":distributor.code,
                "generated_on":datetime.now().strftime("%d/%m/%Y")
            }

            label_entry = models.StockLabel(
                transaction_id = transaction.id,
                distributor_name = label_info["distributor_name"],
                distributor_code = label_info["distributor_code"],
                total_packs = label_info["total_packs"],
                generated_on = datetime.now()
            )
            db.add(label_entry)
            db.commit()
            db.refresh(label_entry)

            qr_text = (
            f"Total Packs: {label_info['total_packs']}\n"
            f"Distributor: {label_info['distributor_name']} ({label_info['distributor_code']})\n"
            f"Generated On: {label_info['generated_on']}"
        )

        # Generate and save QR image
        qr_img = qrcode.make(qr_text)
        qr_filename = f"label_{label_entry.id}.png"
        qr_path = os.path.join(QR_DIR, qr_filename)
        qr_img.save(qr_path)

        label_entry.qr_filename = qr_filename
        db.commit()

    return {"message": "Stock distributed", "transaction_id": transaction.id}


# 4. Lab → Consume Stock (perform tests)
@router.post("/consume")
def consume_stock(
    consume: Schemas.StockConsume,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_payload)
):
    if current_user.role != "lab":
        raise HTTPException(status_code=403, detail="Only labs can consume stock")

    lab_id = current_user.id

    balance = db.query(models.StockBalance).filter(
        models.StockBalance.entity_id == lab_id,
        models.StockBalance.stock_item_id == consume.stock_item_id
    ).first()

    if not balance or balance.quantity < consume.quantity:
        raise HTTPException(status_code=400, detail="Not enough stock to consume")

    balance.quantity -= consume.quantity
    db.add(balance)

    transaction = models.StockTransaction(
        stock_item_id=consume.stock_item_id,
        sender_id=lab_id,
        receiver_id=None,  # consumed
        quantity=consume.quantity,
        type="consumption"
    )
    db.add(transaction)

    db.commit()
    db.refresh(transaction)

    return {"message": "Stock consumed", "transaction_id": transaction.id}


# 5. Get Stock Balance
@router.get("/balance/{entity_id}", response_model=list[Schemas.StockBalanceResponse])
def get_stock_balance(
    entity_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_payload)
):
    balances = db.query(models.StockBalance).filter(models.StockBalance.entity_id == entity_id).all()
    return balances


# 6. Get Stock Transactions
@router.get("/transactions/{entity_id}", response_model=list[Schemas.StockTransactionResponse])
def get_stock_transactions(
    entity_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_payload)
):
    transactions = db.query(models.StockTransaction).filter(
        (models.StockTransaction.sender_id == entity_id) |
        (models.StockTransaction.receiver_id == entity_id)
    ).all()
    return transactions
class PackData(Schemas.BaseModel):
    pack_number: int
    distributor_code: str
    distributor_name: str
    timestamp: str
    type: str = "IVD_PACK"

class QRCodeGenerateRequest(Schemas.BaseModel):
    distributor_code: str
    distributor_name: str
    total_packs: int
    packs: List[PackData]

class QRCodeResponse(Schemas.BaseModel):
    pack_number: int
    distributor_code: str
    qr_content: str
    generated_at: str

class StockLabelResponse(Schemas.BaseModel):
    id: int
    distributor_code: str
    distributor_name: str
    total_packs: int
    generated_on: str
    qr_filename: str

@router.post("/generate-qr-codes")
def generate_qr_codes(
    request: QRCodeGenerateRequest,
    db: Session = Depends(get_db),
    current_user: models.Entity = Depends(get_current_user_payload)
):
    """
    Generate and store QR codes for distributor packs
    """
    if current_user.role != "superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only superadmin can generate QR codes"
        )

    try:
        # Generate unique filename for this batch
        batch_id = str(uuid.uuid4())[:8]
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        qr_filename = f"qr_{request.distributor_code}_{timestamp}_{batch_id}.png"
        qr_path = os.path.join(QR_DIR, qr_filename)

        # Create a combined QR code image with all packs (or individual ones)
        qr_codes_data = []
        
        for pack in request.packs:
            # Create QR content
            qr_content = json.dumps({
                "distributorCode": pack.distributor_code,
                "distributorName": pack.distributor_name,
                "packNumber": pack.pack_number,
                "timestamp": pack.timestamp,
                "type": pack.type,
                "batchId": batch_id
            })
            
            # Generate QR code
            qr = qrcode.QRCode(
                version=1,
                error_correction=qrcode.constants.ERROR_CORRECT_L,
                box_size=10,
                border=4,
            )
            qr.add_data(qr_content)
            qr.make(fit=True)
            
            qr_img = qr.make_image(fill_color="black", back_color="white")
            qr_img.save(qr_path)  # Save individual QR code
            
            qr_codes_data.append({
                "pack_number": pack.pack_number,
                "distributor_code": pack.distributor_code,
                "qr_content": qr_content,
                "generated_at": datetime.now().isoformat()
            })

        # Create stock label record in database
        stock_label = models.StockLabel(
            distributor_code=request.distributor_code,
            distributor_name=request.distributor_name,
            total_packs=request.total_packs,
            generated_on=datetime.now(),
            qr_filename=qr_filename,
            transaction_id=int(batch_id, 16)  # Convert to integer for transaction ID
        )
        
        db.add(stock_label)
        db.commit()
        db.refresh(stock_label)

        return {
            "message": f"Successfully generated {request.total_packs} QR code(s)",
            "stock_label": {
                "id": stock_label.id,
                "distributor_code": stock_label.distributor_code,
                "distributor_name": stock_label.distributor_name,
                "total_packs": stock_label.total_packs,
                "generated_on": stock_label.generated_on.isoformat(),
                "qr_filename": stock_label.qr_filename
            },
            "qr_codes": qr_codes_data
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate QR codes: {str(e)}"
        )

@router.get("/label/{transaction_id}")
def get_label(transaction_id: int, db: Session = Depends(get_db)):
    label = db.query(models.StockLabel).filter(models.StockLabel.transaction_id == transaction_id).first()
    if not label:
        raise HTTPException(status_code=404, detail="Label not found")

    qr_path = os.path.join(QR_DIR, label.qr_filename)
    if not os.path.exists(qr_path):
        raise HTTPException(status_code=404, detail="QR image missing")

    return {
        "id": label.id,
        "total_packs": label.total_packs,
        "distributor_code": label.distributor_code,
        "distributor_name": label.distributor_name,
        "generated_on": label.generated_on.isoformat(),
        "qr_filename": label.qr_filename,
        "qr_url": f"/dis/qr/{label.id}"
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
