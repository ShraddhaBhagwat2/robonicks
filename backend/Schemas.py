from pydantic import BaseModel, EmailStr
from typing import Optional


# ---------------------------
# Distributor / Lab Schemas
# ---------------------------

class DistributorCreate(BaseModel):
    code: str
    name: str
    email: EmailStr
    password: str
    mobile: Optional[str] = None
    address1: str
    address2: str
    address3: Optional[str] = None
    address4: Optional[str] = None
    pin: str


class LabCreate(BaseModel):
    code: str
    name: str
    email: EmailStr
    password: str
    mobile: Optional[str] = None
    address1: str
    address2: str
    address3: Optional[str] = None
    address4: Optional[str] = None
    pin: str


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