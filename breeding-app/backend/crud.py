from sqlalchemy.orm import Session
from sqlalchemy import or_
from models import Species, Individual
import schemas


def calculate_body_value(weight: float, min_weight: float, max_weight: float) -> float:
    return round((weight - min_weight) / (max_weight - min_weight) * 100, 2)


def get_species(db: Session, species_id: int):
    return db.query(Species).filter(Species.id == species_id).first()


def get_all_species(db: Session):
    return db.query(Species).all()


def create_species(db: Session, data: schemas.SpeciesCreate):
    species = Species(
        name=data.name,
        max_height=data.maxHeight,
        min_height=data.minHeight,
        max_weight=data.maxWeight,
        min_weight=data.minWeight,
    )
    db.add(species)
    db.commit()
    db.refresh(species)
    return species


def get_individual(db: Session, individual_id: int):
    return db.query(Individual).filter(Individual.id == individual_id).first()


def get_individuals(
    db: Session,
    species_id: int = None,
    is_big_chunk: bool = None,
    group_num: int = None,
    role: str = None,
    status: str = None,
    skip: int = 0,
    limit: int = 100,
):
    query = db.query(Individual)

    if species_id is not None:
        query = query.filter(Individual.species_id == species_id)
    if is_big_chunk is not None:
        query = query.filter(Individual.is_big_chunk == is_big_chunk)
    if group_num is not None:
        query = query.filter(Individual.group_num == group_num)
    if role is not None:
        query = query.filter(Individual.role == role)
    if status is not None:
        query = query.filter(Individual.status == status)

    total = query.count()
    items = query.offset(skip).limit(limit).all()

    result = []
    for item in items:
        species = db.query(Species).filter(Species.id == item.species_id).first()
        result.append(
            schemas.IndividualOut(
                id=item.id,
                speciesId=item.species_id,
                speciesName=species.name if species else None,
                gender=item.gender,
                height=item.height,
                weight=item.weight,
                voice=item.voice,
                bodyValue=item.body_value,
                isBigChunk=item.is_big_chunk,
                medals=item.medals,
                groupNum=item.group_num,
                role=item.role,
                status=item.status,
                generation=item.generation,
                notes=item.notes,
                createdAt=item.created_at,
            )
        )

    return {"total": total, "items": result}


def create_individual(db: Session, data: schemas.IndividualCreate):
    species = get_species(db, data.speciesId)
    if not species:
        raise ValueError(f"种族ID {data.speciesId} 不存在")

    body_value = calculate_body_value(data.weight, species.min_weight, species.max_weight)

    individual = Individual(
        species_id=data.speciesId,
        gender=data.gender,
        height=data.height,
        weight=data.weight,
        voice=data.voice,
        body_value=body_value,
        is_big_chunk=data.isBigChunk or False,
        medals=data.medals or "",
        group_num=data.groupNum or 1,
        role=data.role or "待分配",
        status=data.status or "培育中",
        generation=data.generation or 1,
        notes=data.notes or "",
    )
    db.add(individual)
    db.commit()
    db.refresh(individual)

    return schemas.IndividualOut(
        id=individual.id,
        speciesId=individual.species_id,
        speciesName=species.name,
        gender=individual.gender,
        height=individual.height,
        weight=individual.weight,
        voice=individual.voice,
        bodyValue=individual.body_value,
        isBigChunk=individual.is_big_chunk,
        medals=individual.medals,
        groupNum=individual.group_num,
        role=individual.role,
        status=individual.status,
        generation=individual.generation,
        notes=individual.notes,
        createdAt=individual.created_at,
    )


def update_individual(db: Session, individual_id: int, data: schemas.IndividualUpdate):
    individual = get_individual(db, individual_id)
    if not individual:
        return None

    species = get_species(db, data.speciesId)
    if not species:
        raise ValueError(f"种族ID {data.speciesId} 不存在")

    body_value = calculate_body_value(data.weight, species.min_weight, species.max_weight)

    individual.species_id = data.speciesId
    individual.gender = data.gender
    individual.height = data.height
    individual.weight = data.weight
    individual.voice = data.voice
    individual.body_value = body_value
    individual.is_big_chunk = data.isBigChunk or False
    individual.medals = data.medals or ""
    individual.group_num = data.groupNum or 1
    individual.role = data.role or "待分配"
    individual.status = data.status or "培育中"
    individual.generation = data.generation or 1
    individual.notes = data.notes or ""

    db.commit()
    db.refresh(individual)

    return schemas.IndividualOut(
        id=individual.id,
        speciesId=individual.species_id,
        speciesName=species.name,
        gender=individual.gender,
        height=individual.height,
        weight=individual.weight,
        voice=individual.voice,
        bodyValue=individual.body_value,
        isBigChunk=individual.is_big_chunk,
        medals=individual.medals,
        groupNum=individual.group_num,
        role=individual.role,
        status=individual.status,
        generation=individual.generation,
        notes=individual.notes,
        createdAt=individual.created_at,
    )


def delete_individual(db: Session, individual_id: int):
    individual = get_individual(db, individual_id)
    if not individual:
        return False
    db.delete(individual)
    db.commit()
    return True


def calculate_pairing(db: Session, father_id: int, mother_id: int):
    father = get_individual(db, father_id)
    mother = get_individual(db, mother_id)

    if not father or not mother:
        raise ValueError("父本或母本不存在")

    child_weight = round((father.weight + mother.weight) / 2, 2)
    child_body_value = round((father.body_value + mother.body_value) / 2, 2)

    return schemas.CalculateResponse(
        childWeight=child_weight,
        childBodyValue=child_body_value,
        fatherBodyValue=father.body_value,
        motherBodyValue=mother.body_value,
    )


def export_all(db: Session):
    species_list = get_all_species(db)
    individuals = db.query(Individual).all()

    export_data = {
        "species": [
            {
                "name": s.name,
                "maxHeight": s.max_height,
                "minHeight": s.min_height,
                "maxWeight": s.max_weight,
                "minWeight": s.min_weight,
            }
            for s in species_list
        ],
        "individuals": [
            {
                "speciesId": ind.species_id,
                "gender": ind.gender,
                "height": ind.height,
                "weight": ind.weight,
                "voice": ind.voice,
                "isBigChunk": ind.is_big_chunk,
                "medals": ind.medals,
                "groupNum": ind.group_num,
                "role": ind.role,
                "status": ind.status,
                "generation": ind.generation,
                "notes": ind.notes,
            }
            for ind in individuals
        ],
    }

    return export_data


def import_data(db: Session, data: dict):
    imported = 0

    for species_data in data.get("species", []):
        existing = db.query(Species).filter(Species.name == species_data["name"]).first()
        if not existing:
            species = Species(
                name=species_data["name"],
                max_height=species_data["maxHeight"],
                min_height=species_data["minHeight"],
                max_weight=species_data["maxWeight"],
                min_weight=species_data["minWeight"],
            )
            db.add(species)
            db.flush()

    for ind_data in data.get("individuals", []):
        species = db.query(Species).filter(Species.id == ind_data.get("speciesId")).first()
        if not species:
            continue
        body_value = calculate_body_value(ind_data["weight"], species.min_weight, species.max_weight)
        individual = Individual(
            species_id=ind_data["speciesId"],
            gender=ind_data["gender"],
            height=ind_data.get("height"),
            weight=ind_data["weight"],
            voice=ind_data.get("voice"),
            body_value=body_value,
            is_big_chunk=ind_data.get("isBigChunk", False),
            medals=ind_data.get("medals", ""),
            group_num=ind_data.get("groupNum", 1),
            role=ind_data.get("role", "待分配"),
            status=ind_data.get("status", "培育中"),
            generation=ind_data.get("generation", 1),
            notes=ind_data.get("notes", ""),
        )
        db.add(individual)
        imported += 1

    db.commit()
    return imported
