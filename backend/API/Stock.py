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


# @router.post("/generate-qr-codes")
# def generate_qr_codes(
#     request: QRCodeGenerateRequest,
#     db: Session = Depends(get_db),
#     current_user: models.Entity = Depends(get_current_user_payload)
# ):
#     if current_user.role != "superadmin":
#         raise HTTPException(status_code=403, detail="Only superadmin can generate QR codes")

#     try:
#         # --- Get Next Incremental Batch ID ---
#         last_batch = db.query(models.StockLabel).order_by(models.StockLabel.id.desc()).first()
#         next_batch_id = (last_batch.id + 1) if last_batch else 1

#         timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
#         qr_codes_data = []

#         # --- Create Stock Label with Status inactive ---
#         stock_label = models.StockLabel(
#             id = next_batch_id,
#             distributor_code=request.distributor_code,
#             distributor_name=request.distributor_name,
#             total_packs=request.total_packs,
#             generated_on=datetime.now(),
#             qr_filename=f"batch_{next_batch_id}.png",
#             status="inactive"
#         )

#         db.add(stock_label)
#         db.commit()
#         db.refresh(stock_label)

        
#         for pack in request.packs:
#             qr_content = {
#                 "distributorCode": pack.distributor_code,
#                 "distributorName": pack.distributor_name,
#                 "packNumber": pack.pack_number,
#                 "timestamp": pack.timestamp,
#                 "type": pack.type,
#                 "batchId": next_batch_id
#             }

#             qr_json_str = json.dumps(qr_content)
#             filename = f"{request.distributor_code}_pack{pack.pack_number}_{timestamp}.png"
#             file_path = os.path.join(QR_DIR, filename)

#             qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_L)
#             qr.add_data(qr_json_str)
#             qr.make(fit=True)
#             img = qr.make_image(fill_color="black", back_color="white")
#             img.save(file_path)

#             qr_codes_data.append({
#                 "pack_number": pack.pack_number,
#                 "distributor_code": pack.distributor_code,
#                 "qr_content": qr_json_str,
#                 "qr_image": filename,
#                 "generated_at": datetime.now().isoformat()
#             })

#         return {
#             "message": "QR codes generated",
#             "batch_id": stock_label.id,
#             "status": stock_label.status,
#             "qr_codes": qr_codes_data
#         }

#     except Exception as e:
#         db.rollback()
#         raise HTTPException(status_code=500, detail=str(e))

# @router.post("/activate-batch")
# def activate_batch(
#     batch_id:int,
#     distributor_code:str,
#     lab_address:str,
#     db:Session = Depends(get_db),
#     current_user:models.Entity = Depends(get_current_user_payload)
# ):
#     if current_user.role!="superadmin":
#         raise HTTPException(status_code=403,detail="Only superadmin can access")
#     db.query(models.StockLabel).update({models.StockLabel.status:"inactive"})
#     batch =db.query(models.StockLabel).filter(models.StockLabel.id==batch_id).first()
#     if not batch:
#         raise HTTPException(status_code=404,detail="Batch not found")
#     batch.status = "active"
#     db.commit()
    
#     assignment = models.BatchAssignment(
#         batch_id=batch_id,
#         distributor_code=distributor_code,
#         lab_address=lab_address
#     )
#     db.add(assignment)
#     db.commit()
    
#     return {
#         "message":"Batch activated successfully",
#         "active_batch":batch_id,
#         "assigned_to":{
#             "lab_address":lab_address,
#             "distributor_code":distributor_code
#         }
#     }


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

# ---------------------------------------------------------
#  SYNC ENDPOINT - Receives Data from Machine
# ---------------------------------------------------------
class SyncDataRequest(Schemas.BaseModel):
    machine_id: str
    stock_json: str
    consumption_count: int

@router.post("/sync")
def sync_machine_data(
    data: SyncDataRequest, 
    db: Session = Depends(get_db)
    # Note: You might want to add a machine-specific token auth here later
):
    """
    Receives the 'stock_json' blob from the machine and saves it to the cloud DB.
    """
    # 1. Find the Machine (Optional validation)
    # machine = db.query(models.Machine).filter(models.Machine.machine_id == data.machine_id).first()
    # if not machine:
    #     raise HTTPException(status_code=404, detail="Machine not registered")

    # 2. Save the Snapshot to Cloud
    # We use the same 'LocalStockSnapshot' model on the cloud to mirror the machine state
    cloud_snapshot = models.LocalStockSnapshot(
        # lab_id=machine.lab_id, # Uncomment if you want to link to Lab
        stock_json=data.stock_json,
        average_consumption=data.consumption_count,
        synced=True,
        created_at=datetime.now()
    )
    
    db.add(cloud_snapshot)
    db.commit()
    
    return {"status": "synced", "received_at": datetime.now()}

@router.post("/load-reagent")
def load_reagent_pack(
    payload: Schemas.LoadReagentRequest,
    db: Session = Depends(get_db)
):
    """
    Called by Machine when loading a reagent.
    1. Validates Machine & Lab.
    2. Decodes QR to find Batch.
    3. Moves Batch Status from DISTRIBUTOR -> LAB (if not already).
    4. Marks specific Pack as USED.
    """
    
    # 1. Validate Machine & Find Lab
    machine = db.query(models.MachineRegistry).filter(
        models.MachineRegistry.machine_code == payload.machine_code
    ).first()
    
    if not machine:
        raise HTTPException(status_code=404, detail="Machine not registered")
    
    # Find the Lab Entity ID based on the lab_name in MachineRegistry
    # (Assuming Lab Name is unique, or you might want to store lab_id in MachineRegistry later)
    lab_entity = db.query(models.Entity).filter(
        models.Entity.name == machine.lab_name, 
        models.Entity.type == "lab"
    ).first()
    
    if not lab_entity:
        raise HTTPException(status_code=404, detail=f"Lab '{machine.lab_name}' not found in Entity records")

    # 2. Parse QR Code
    try:
        # Expecting QR format like: {"batchId": "BATCH-2026-0001", "packNumber": 1, ...}
        qr_data = json.loads(payload.qr_payload)
        batch_business_id = qr_data.get("batchId")
        pack_number = qr_data.get("packNumber")
    except:
        raise HTTPException(status_code=400, detail="Invalid QR Code Format")

    # 3. Find the Batch (StockLabel)
    batch = db.query(models.StockLabel).filter(
        models.StockLabel.batch_id == batch_business_id
    ).first()
    
    if not batch:
        raise HTTPException(status_code=404, detail="Invalid Batch ID")

    # 4. LOGIC: Check Status & Assign to Lab
    # If currently at Distributor (inactive), move it to Lab
    if batch.status == "inactive" or batch.status == "AT_DISTRIBUTOR":
        batch.status = "AT_LAB"
        
        # Create Assignment Record
        assignment = models.BatchAssignment(
            lab_id=lab_entity.id,
            batch_id=batch.id,
            distributor_code=batch.distributor_code,
            lab_address=lab_entity.address1 or "Registered Address"
        )
        db.add(assignment)
        db.commit()
    
    # Optional: Security Check - Ensure this batch belongs to this lab if already active
    # (Skipped for simplicity, assuming physical possession implies ownership)

    # 5. Mark the specific Pack as USED
    pack = db.query(models.StockPack).filter(
        models.StockPack.batch_pk == batch.id,
        models.StockPack.pack_number == pack_number
    ).first()
    
    if pack:
        if pack.is_used:
             # Decide: Allow re-loading? Or Block? 
             # For now, we allow it but warn, or just pass.
             pass
        else:
            pack.is_used = True
            pack.used_at = datetime.now()
            db.add(pack)
            db.commit()
    else:
        raise HTTPException(status_code=404, detail="Pack not found in Batch")

    return {
        "status": "success",
        "message": "Reagent Loaded Successfully",
        "batch_id": batch.batch_id,
        "pack_number": pack_number,
        "expiry": "2026-09-20", # You can add expiry to StockLabel model later
        "current_status": "AT_LAB"
    }