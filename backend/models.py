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


class Entity(Base):
    __tablename__ = "entities"

    id = Column(Integer, primary_key=True, autoincrement=True)
    type = Column(Enum("owner", "lab", "distributor", name="entity_type"), nullable=False, doc="Entity type")
    email = Column(String(100), unique=True, nullable=False)
    password = Column(String(255), nullable=False)
    code = Column(String(15), unique=True, nullable=False, doc="Lab ID / Distributor Code")
    name = Column(String(50), nullable=False)
    mobile = Column(String(12))
    address1 = Column(String(20))
    address2 = Column(String(20))
    address3 = Column(String(20))
    address4 = Column(String(20))
    pin = Column(String(10))
    role = Column(String(20), nullable=False)

    parent_id = Column(Integer, ForeignKey("entities.id"), doc="Labs → Distributor")
    parent = relationship("Entity", remote_side=[id], backref="children")

    # simple tracking at entity level
    stock_packs = Column(Integer, default=0, doc="Current unopened packs")
    stock_tests = Column(Integer, default=0, doc="Current opened tests")

    created_at = Column(DateTime, server_default=func.current_timestamp())
    updated_at = Column(DateTime, server_default=func.current_timestamp(), onupdate=func.current_timestamp())

    # relationships
    lab_results = relationship("LabResult", back_populates="lab")
    stock_logs = relationship("StockLog", back_populates="entity")


class LabResult(Base):
    __tablename__ = "lab_results"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    date = Column(Date, nullable=False)
    patient_id = Column(String(15), nullable=False, doc="Inline patient ID")
    lab_id = Column(Integer, ForeignKey("entities.id"), nullable=False, doc="Must be type = lab")
    result = Column(Numeric(10, 2), nullable=False)
    time_ms = Column(Integer, nullable=False, doc="Test time in ms")
    created_at = Column(DateTime, server_default=func.current_timestamp())

    lab = relationship("Entity", back_populates="lab_results")


class StockLog(Base):
    __tablename__ = "stock_logs"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    entity_id = Column(Integer, ForeignKey("entities.id"))
    record_type = Column(Enum("transaction", "snapshot", "consumption", name="record_type"), nullable=False)
    transaction_date = Column(Date, server_default=func.current_date())
    packs = Column(Integer, default=0)
    tests = Column(Integer, default=0)
    note = Column(Text)
    created_at = Column(DateTime, server_default=func.current_timestamp())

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
