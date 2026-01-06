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
    Boolean,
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
    city = Column(String(50))     # Map this from PendingInstallation.city
    state = Column(String(50))    # Map this from PendingInstallation.state
    country = Column(String(50))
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
    username = Column(String(50),nullable=False)
    date = Column(DateTime, default=datetime.utcnow)

    lab_id = Column(Integer, ForeignKey("entities.id"), nullable=False)

    # 🔥 BOTH stored here ↓↓↓↓↓↓
    distributor_id = Column(Integer, ForeignKey("distributor.id"), nullable=True)
    distributor_code = Column(String(15), ForeignKey("distributor.code"), nullable=True)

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

    id = Column(Integer, primary_key=True, index=True)

    # 🔥 BUSINESS BATCH ID (YOU MISSED THIS)
    batch_id = Column(String(30), unique=True, index=True, nullable=False)

    transaction_id = Column(Integer, ForeignKey("stock_transactions.id"), nullable=True)

    distributor_code = Column(String(15), ForeignKey("distributor.code"), nullable=False)
    distributor_name = Column(String(100), nullable=False)

    total_packs = Column(Integer, nullable=False)
    generated_on = Column(DateTime, default=datetime.utcnow)

    status = Column(String(20), default="inactive")
    qr_filename = Column(String(255), nullable=True)

    transaction = relationship("StockTransaction")
    distributor_rel = relationship("Distributor", foreign_keys=[distributor_code])



from sqlalchemy import event, text
from datetime import datetime

@event.listens_for(StockLabel, "before_insert")
def generate_batch_id(mapper, connection, target):
    year = datetime.utcnow().year

    result = connection.execute(
        text(
            """
            SELECT COUNT(*) FROM stock_labels
            WHERE batch_id LIKE :pattern
            """
        ),
        {"pattern": f"BATCH-{year}-%"}
    ).scalar_one()

    target.batch_id = f"BATCH-{year}-{(result + 1):06d}"

class StockPack(Base):
    __tablename__ = "stock_packs"

    id = Column(Integer, primary_key=True, autoincrement=True)

    batch_pk = Column(Integer, ForeignKey("stock_labels.id"), nullable=False)
    batch_id = Column(String(30), nullable=False)  # 🔥 same business batch id

    pack_number = Column(Integer, nullable=False)

    qr_filename = Column(String(255), nullable=False)
    qr_payload = Column(Text, nullable=False)

    is_used = Column(Boolean, default=False)
    used_at = Column(DateTime, nullable=True)

    created_at = Column(DateTime, server_default=func.current_timestamp())

    batch = relationship("StockLabel", backref="packs")

class BatchAssignment(Base):
    __tablename__ = "batch_assignments"

    id = Column(Integer, primary_key=True, index=True)
    lab_id = Column(Integer, ForeignKey("entities.id"))

    batch_id = Column(Integer, ForeignKey("stock_labels.id"))
    distributor_code = Column(String)
    lab_address = Column(String)
    assigned_on = Column(DateTime, default=datetime.utcnow)

    stock_label = relationship("StockLabel")
class Consumption(Base):
    __tablename__="consumption"
    id= Column(Integer,primary_key=True,index=True)
    lab_id = Column(Integer, ForeignKey("entities.id"))

    negative = Column(Integer,nullable=True)
    positive = Column(Integer,nullable=False)
    Month = Column(String)
    peak_time=Column(DateTime)
    Off_peak_time = Column(DateTime)
    
class LocalStockSnapshot(Base):
    __tablename__ = "local_stock_snapshots"

    id = Column(Integer, primary_key=True, autoincrement=True)
    lab_id = Column(Integer, ForeignKey("entities.id"))

    # ✅ Full JSON from your table
    stock_json = Column(Text, nullable=False)

    # ✅ Average consumption
    average_consumption = Column(Integer)

    # ✅ Sync control
    synced = Column(Boolean, default=False)
    retry_count = Column(Integer, default=0)
    last_sync_at = Column(DateTime, nullable=True)

    created_at = Column(DateTime, server_default=func.current_timestamp())
    
    
    
class Machine(Base):
    __tablename__ = "machines"

    id = Column(Integer, primary_key=True)
    lab_id = Column(Integer, ForeignKey("entities.id"))
    distributor_code = Column(String(15))
    created_at = Column(DateTime, server_default=func.current_timestamp())
    machine_id = Column(String(15), unique=True, index=True, nullable=True)
    lab = relationship("Entity")
@event.listens_for(Machine, "after_insert")
def generate_machine_code(mapper, connection, target):
    code = f"MAH{target.id:03d}"
    connection.execute(
        update(Machine)
        .where(Machine.id == target.id)
        .values(machine_id=code)
    )

    
    # ... (Paste the rest of the huge schema you shared earlier here) ...
class TestResult(Base):
    __tablename__ = "test_results"

    id = Column(Integer, primary_key=True, autoincrement=True)

    # Sample identification
    sample_id = Column(String(50), nullable=False, index=True)
    patient_id = Column(String(50), nullable=True)
    patient_name = Column(String(200), nullable=True)
    
    # Patient demographics
    patient_first_name = Column(String(100), nullable=True)
    patient_last_name = Column(String(100), nullable=True)
    patient_dob = Column(String(20), nullable=True)
    patient_gender = Column(String(10), nullable=True)
    patient_phone = Column(String(20), nullable=True)
    
    # Test information
    test_name = Column(String(100), nullable=False)
    test_code = Column(String(50), nullable=True)
    loinc_code = Column(String(50), nullable=True)
    
    # Test results
    result_value = Column(String(100), nullable=True)
    result_unit = Column(String(50), nullable=True)
    reference_range = Column(String(100), nullable=True)
    abnormal_flag = Column(String(10), nullable=True)
    result_status = Column(String(10), default='F')
    
    # Parasite-specific results
    parasite_detected = Column(Boolean, default=False)
    parasite_species = Column(String(200), nullable=True)
    parasite_count = Column(Integer, nullable=True)
    microscopy_findings = Column(Text, nullable=True)
    
    # Multiple observations (JSON format)
    observations_json = Column(Text, nullable=True)
    
    # Order information
    order_number = Column(String(50), nullable=True)
    ordering_provider = Column(String(200), nullable=True)
    
    # Device information
    device_id = Column(String(50), nullable=True)
    operator_id = Column(String(50), nullable=True)
    
    # Timestamps
    sample_collected_at = Column(DateTime, nullable=True)
    test_performed_at = Column(DateTime, default=datetime.utcnow)
    result_reported_at = Column(DateTime, nullable=True)
    
    # Record creation time (Cloud timestamp)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Protocol messages
    hl7_message = Column(Text, nullable=True)
    astm_message = Column(Text, nullable=True)
    
    # Transmission status (Cloud Logic)
    transmitted = Column(Boolean, default=False)
    transmitted_at = Column(DateTime, nullable=True)
    transmission_protocol = Column(String(10), nullable=True)
    transmission_status = Column(String(50), nullable=True)
    
    # Sync status
    # Note: On Cloud, 'synced' usually means "Synced to Hospital System" 
    # or it can be ignored since this IS the destination.
    synced = Column(Boolean, default=True) 
    sync_attempts = Column(Integer, default=0)
    last_sync_at = Column(DateTime, nullable=True)

# Add this Enum near the top with your other Enums
class InstallStatus(str, enum.Enum):
    PENDING = "PENDING"
    COMPLETED = "COMPLETED"

# Add this NEW Class to models.py
class MachineRegistry(Base):
    __tablename__ = "machine_registry"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # These match your machine_config.txt from the machine side
    machine_code = Column(String, unique=True, index=True) 
    distributor_code = Column(String)
    lab_name = Column(String)
    
    # This is what the server tracks (INACTIVE -> ACTIVE)
    status = Column(String, default="INACTIVE") 
    otp = Column(String, nullable=True)
    # ✅ Fixed: Removed 'datetime.datetime'
    created_at = Column(DateTime, default=datetime.utcnow) 
    updated_at = Column(DateTime, default=datetime.utcnow)