from pydantic import BaseModel, EmailStr
from typing import Optional,List


# ---------------------------
# Distributor / Lab Schemas
# ---------------------------
class DistributorCreate(BaseModel):
    name: str
    email: EmailStr
    
    mobile: Optional[str] = None
    address1: str
    address2: Optional[str] = None # Changed to Optional to match your logic
    
    # ✅ UPDATED: Matches your new Database columns
    city: str
    state: str
    country: str
    
    pin: str


class LabCreate(BaseModel):
    name: str
    email: EmailStr
    mobile: str
    address1: str
    address2: Optional[str] = None
    
    # ✅ UPDATED: Matches your new Database columns
    city: str
    state: str
    country: str
    
    pin: str
    code: str   # distributor code
    machine_id: Optional[str] = None  # ✅ OPTIONAL # ✅ OPTIONAL



# ---------------------------
# Stock Schemas
# ---------------------------

class StockItemCreate(BaseModel):
    name: str
    description: Optional[str] = None
    unit: str   # e.g., "box", "kit"
    initial_quantity:int

class StockItemResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    unit: str

    class Config:
        orm_mode = True


class StockDistribute(BaseModel):
    stock_item_id: int
    receiver_id: int   # entity who will receive the stock
    quantity: int


class StockTransactionResponse(BaseModel):
    id: int
    stock_item_id: int
    sender_id: Optional[int]
    receiver_id: int
    quantity: int

    class Config:
        orm_mode = True


class StockBalanceResponse(BaseModel):
    entity_id: int
    stock_item_id: int
    quantity: int

    class Config:
        orm_mode = True
class StockConsume(BaseModel):
    entity_id: int
    item_code: str
    tests_used: int
    note: Optional[str] = None


class GenerateOtpRequest(BaseModel):
    name: str
    code: str

# Response schema for OTP generation
class GenerateOtpResponse(BaseModel):
    message: str
    valid_for: str

# Request schema for OTP verification
class VerifyOtpRequest(BaseModel):
    code: str
    otp: str

# Response schema for OTP verification
class VerifyOtpResponse(BaseModel):
    message: str

class PackData(BaseModel):
    pack_number: int
    distributor_code: str
    distributor_name: str
    timestamp: str
    type: str = "IVD_PACK"

class QRCodeGenerateRequest(BaseModel):
    distributor_code: str
    distributor_name: str
    total_packs: int
    packs: List[PackData]

class QRCodeResponse(BaseModel):
    pack_number: int
    distributor_code: str
    qr_content: str
    generated_at: str

class StockLabelResponse(BaseModel):
    id: int
    distributor_code: str
    distributor_name: str
    total_packs: int
    generated_on: str
    qr_filename: str
    
    
class PackData(BaseModel):
    pack_number: int
    distributor_code: str
    distributor_name: str
    timestamp: str
    type: str = "IVD_PACK"

class QRCodeGenerateRequest(BaseModel):
    distributor_code: str
    distributor_name: str
    total_packs: int
    packs: List[PackData]

class QRCodeResponse(BaseModel):
    pack_number: int
    distributor_code: str
    qr_content: str
    generated_at: str

class StockLabelResponse(BaseModel):
    id: int
    distributor_code: str
    distributor_name: str
    total_packs: int
    generated_on: str
    qr_filename: str
class LoadReagentRequest(BaseModel):
    machine_code: str
    qr_payload: str