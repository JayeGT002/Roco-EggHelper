from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class SpeciesBase(BaseModel):
    name: str
    maxHeight: float
    minHeight: float
    maxWeight: float
    minWeight: float


class SpeciesCreate(SpeciesBase):
    pass


class SpeciesOut(SpeciesBase):
    id: int

    class Config:
        from_attributes = True


class IndividualBase(BaseModel):
    speciesId: int
    gender: str
    height: Optional[float] = None
    weight: float
    voice: Optional[str] = None
    isBigChunk: Optional[bool] = False
    medals: Optional[str] = ""
    groupNum: Optional[int] = 1
    role: Optional[str] = "待分配"
    status: Optional[str] = "培育中"
    generation: Optional[int] = 1
    notes: Optional[str] = ""


class IndividualCreate(IndividualBase):
    pass


class IndividualUpdate(IndividualBase):
    pass


class IndividualOut(IndividualBase):
    id: int
    bodyValue: float
    speciesName: Optional[str] = None
    createdAt: Optional[datetime] = None

    class Config:
        from_attributes = True


class CalculateRequest(BaseModel):
    fatherId: int
    motherId: int


class CalculateResponse(BaseModel):
    childWeight: float
    childBodyValue: float
    fatherBodyValue: float
    motherBodyValue: float


class ImportResponse(BaseModel):
    imported: int
