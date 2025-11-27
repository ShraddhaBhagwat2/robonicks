from sqlalchemy import (
    Column,
    String,
    BigInteger,
    Integer,
    Enum,
    Numeric,
    Date,
    DateTime,
    ForeignKey,
    Text,
    func,
)
from sqlalchemy.orm import relationship
from database import Base
from sqlalchemy import event
import enum
from sqlalchemy import update
from datetime import datetime

class Entity(Base):
    __tablename__ = "entities"

    id = Column(Integer, primary_key=True, autoincrement=True)
    type = Column(Enum("owner", "lab", "distributor", name="entity_type"), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password = Column(String(255), nullable=True)
    name = Column(String(50), nullable=False)
    mobile = Column(BigInteger)
    address1 = Column(String(20))
    address2 = Column(String(20))
    address3 = Column(String(20))
    address4 = Column(String(20))
    pin = Column(Integer)
    role = Column(String(20), nullable=False)

    parent_id = Column(Integer, ForeignKey("entities.id"))
    parent = relationship("Entity", remote_side=[id], backref="children")

    stock_packs = Column(Integer, default=0)
    stock_tests = Column(Integer, default=0)

    created_at = Column(DateTime, server_default=func.current_timestamp())
    updated_at = Column(DateTime, server_default=func.current_timestamp(), onupdate=func.current_timestamp())

    lab_results = relationship("LabResult", back_populates="lab")
    stock_logs = relationship("StockLog", back_populates="entity")
    distributor = relationship("Distributor", back_populates="dist", uselist=False)  # added

class Distributor(Base):
    __tablename__ = "distributor"

    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(50), nullable=False)
    code = Column(String(15), unique=True, index=True, nullable=True)
    dist_id = Column(Integer, ForeignKey("entities.id"), nullable=False)

    dist = relationship("Entity", back_populates="distributor")
    otps = relationship("Otp", back_populates="distributor")

    # NEW: Reverse relationship for LabResult
    lab_results = relationship(
        "LabResult",
        foreign_keys="LabResult.distributor_id",
        back_populates="distributor"
    )

 

# Auto-generate distributor code after insert (D0001, D0002…)
@event.listens_for(Distributor, "after_insert")
def set_code(mapper, connection, target):
    new_code = f"D{target.id:04d}"
    connection.execute(
        update(Distributor).where(Distributor.id == target.id).values(code=new_code)
    )


class OTPStatus(str, enum.Enum):
    active = "active"
    inactive = "inactive"


class Otp(Base):
    __tablename__ = "otps"

    id = Column(Integer, primary_key=True, index=True)
    dist_id = Column(Integer, ForeignKey("distributor.id"), nullable=False)
    otp = Column(String, index=True)
    expires_at = Column(DateTime)
    status = Column(Enum(OTPStatus), default=OTPStatus.active)

    distributor = relationship("Distributor", back_populates="otps")

class LabResult(Base):
    __tablename__ = "lab_results"

    id = Column(Integer, primary_key=True, autoincrement=True)
    date = Column(DateTime, default=datetime.utcnow)

    lab_id = Column(Integer, ForeignKey("entities.id"), nullable=False)

    # 🔥 BOTH stored here ↓↓↓↓↓↓
    distributor_id = Column(Integer, ForeignKey("distributor.id"), nullable=True)
    distributor_code = Column(String(15), ForeignKey("distributor.code"), nullable=True)

    result = Column(Numeric(10, 2), nullable=False)
    time_ms = Column(Integer, nullable=False)
    created_at = Column(DateTime, server_default=func.current_timestamp())
    code = Column(String(15), unique=True, index=True, nullable=True)

    # Relationship to Lab (Entity)
    lab = relationship("Entity", back_populates="lab_results")

    # Relationship to Distributor → using ID
    distributor = relationship("Distributor", foreign_keys=[distributor_id])

    # Relationship to Distributor → using CODE (optional usage)
    distributor_by_code = relationship(
        "Distributor",
        foreign_keys=[distributor_code],
        primaryjoin="Distributor.code == LabResult.distributor_code",
        viewonly=True
    )


class StockLog(Base):
    __tablename__ = "stock_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    entity_id = Column(Integer, ForeignKey("entities.id"))
    record_type = Column(Enum("transaction", "snapshot", "consumption", name="record_type"), nullable=False)
    transaction_date = Column(Date, server_default=func.current_date())
    packs = Column(Integer, default=0)
    tests = Column(Integer, default=0)
    note = Column(Text)
    distributor_code = Column(Integer,ForeignKey(Distributor.code))
    created_at = Column(DateTime, server_default=func.current_timestamp())
    qr_file = Column(DateTime,default=datetime.utcnow)
    
    entity = relationship("Entity", back_populates="stock_logs")


class Utilization(Base):
    __tablename__ = "utilization"

    id = Column(Integer, primary_key=True, autoincrement=True)
    interface = Column(String(100))
    protocol = Column(String(100))
    communication = Column(String(100))
    external_id = Column(String(50))
    created_at = Column(DateTime, server_default=func.current_timestamp())




class StockItem(Base):
    __tablename__ = "stock_items"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    unit = Column(String(20), nullable=False)  # e.g., "box", "kit"
    initial_quantity = Column(Integer, nullable=False)

    created_by = Column(Integer, ForeignKey("entities.id"))
    created_at = Column(DateTime, server_default=func.current_timestamp())


class StockBalance(Base):
    __tablename__ = "stock_balances"

    id = Column(Integer, primary_key=True, autoincrement=True)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False)
    stock_item_id = Column(Integer, ForeignKey("stock_items.id"), nullable=False)
    quantity = Column(Integer, default=0)

    entity = relationship("Entity", backref="stock_balances")
    stock_item = relationship("StockItem")


class StockTransaction(Base):
    __tablename__ = "stock_transactions"

    id = Column(Integer, primary_key=True, autoincrement=True)  # <- Changed
    stock_item_id = Column(Integer, ForeignKey("stock_items.id"), nullable=False)
    sender_id = Column(Integer, ForeignKey("entities.id"), nullable=True)
    receiver_id = Column(Integer, ForeignKey("entities.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    created_at = Column(DateTime, server_default=func.current_timestamp())

    stock_item = relationship("StockItem")
    sender = relationship("Entity", foreign_keys=[sender_id])
    receiver = relationship("Entity", foreign_keys=[receiver_id])


class StockLabel(Base):
    __tablename__ = "stock_labels"

    id = Column(Integer, primary_key=True, autoincrement=True)
    transaction_id = Column(Integer, ForeignKey("stock_transactions.id"), nullable=True)
    distributor_code = Column(String(15), ForeignKey("distributor.code"))
    distributor_name = Column(String(100), nullable=False)
    total_packs = Column(Integer, nullable=False)
    generated_on = Column(DateTime, default=datetime.utcnow)
    qr_filename = Column(String(255))

    transaction = relationship("StockTransaction")
    distributor_rel = relationship("Distributor", foreign_keys=[distributor_code])