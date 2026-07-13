import json
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from database import engine, get_db, Base
from models import Species
from schemas import (
    SpeciesOut,
    SpeciesCreate,
    IndividualCreate,
    IndividualUpdate,
    IndividualOut,
    CalculateRequest,
    CalculateResponse,
    ImportResponse,
)
import crud
import init_data

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

Base.metadata.create_all(bind=engine)

import os

STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")


@asynccontextmanager
async def lifespan(app: FastAPI):
    db = next(get_db())
    try:
        init_data.init_species_data(db)
    finally:
        db.close()
    yield


app = FastAPI(title="洛克王国育种管理器", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/species", response_model=list[SpeciesOut])
def list_species(db: Session = Depends(get_db)):
    return crud.get_all_species(db)


@app.post("/api/species", response_model=SpeciesOut)
def add_species(data: SpeciesCreate, db: Session = Depends(get_db)):
    return crud.create_species(db, data)


@app.get("/api/individuals")
def list_individuals(
    species_id: int = None,
    is_big_chunk: bool = None,
    group_num: int = None,
    role: str = None,
    status: str = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    return crud.get_individuals(
        db,
        species_id=species_id,
        is_big_chunk=is_big_chunk,
        group_num=group_num,
        role=role,
        status=status,
        skip=skip,
        limit=limit,
    )


@app.post("/api/individuals", response_model=IndividualOut)
def add_individual(data: IndividualCreate, db: Session = Depends(get_db)):
    try:
        return crud.create_individual(db, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.put("/api/individuals/{individual_id}", response_model=IndividualOut)
def update_individual(individual_id: int, data: IndividualUpdate, db: Session = Depends(get_db)):
    try:
        result = crud.update_individual(db, individual_id, data)
        if result is None:
            raise HTTPException(status_code=404, detail="个体不存在")
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.delete("/api/individuals/{individual_id}")
def delete_individual(individual_id: int, db: Session = Depends(get_db)):
    success = crud.delete_individual(db, individual_id)
    if not success:
        raise HTTPException(status_code=404, detail="个体不存在")
    return {"success": True}


@app.post("/api/calculate", response_model=CalculateResponse)
def calculate(data: CalculateRequest, db: Session = Depends(get_db)):
    try:
        return crud.calculate_pairing(db, data.fatherId, data.motherId)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/export")
def export_data(db: Session = Depends(get_db)):
    export = crud.export_all(db)
    return JSONResponse(content=export, headers={
        "Content-Disposition": "attachment; filename=breeding-backup.json"
    })


@app.post("/api/import", response_model=ImportResponse)
async def import_data(file: UploadFile = File(...), db: Session = Depends(get_db)):
    try:
        content = await file.read()
        data = json.loads(content.decode("utf-8"))
        imported = crud.import_data(db, data)
        return ImportResponse(imported=imported)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="无效的 JSON 文件")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if os.path.exists(STATIC_DIR) and os.path.isdir(STATIC_DIR):
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
