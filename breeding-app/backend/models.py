from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey
from database import Base


class Species(Base):
    __tablename__ = "species"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    max_height = Column(Float, nullable=False)
    min_height = Column(Float, nullable=False)
    max_weight = Column(Float, nullable=False)
    min_weight = Column(Float, nullable=False)


class Individual(Base):
    __tablename__ = "individuals"

    id = Column(Integer, primary_key=True, index=True)
    species_id = Column(Integer, ForeignKey("species.id"), nullable=False)
    gender = Column(String, nullable=False)
    height = Column(Float, nullable=True)
    weight = Column(Float, nullable=False)
    voice = Column(String, nullable=True)
    body_value = Column(Float, nullable=False)
    is_big_chunk = Column(Boolean, default=False)
    medals = Column(String, default="")
    group_num = Column(Integer, default=1)
    role = Column(String, default="待分配")
    status = Column(String, default="培育中")
    generation = Column(Integer, default=1)
    notes = Column(String, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
