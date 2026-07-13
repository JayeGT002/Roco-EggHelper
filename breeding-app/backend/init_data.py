import json
import os
import logging
from sqlalchemy.orm import Session
from models import Species

logger = logging.getLogger(__name__)

SPECIES_JSON_PATH = os.environ.get("SPECIES_JSON_PATH", "/app/data/species.json")


def init_species_data(db: Session):
    existing_count = db.query(Species).count()
    if existing_count > 0:
        logger.info(f"数据库已有 {existing_count} 条种族数据，跳过初始化")
        return

    if not os.path.exists(SPECIES_JSON_PATH):
        logger.error(f"种族数据文件不存在: {SPECIES_JSON_PATH}")
        return

    with open(SPECIES_JSON_PATH, "r", encoding="utf-8") as f:
        species_list = json.load(f)

    for item in species_list:
        species = Species(
            name=item["name"],
            max_height=item["maxHeight"],
            min_height=item["minHeight"],
            max_weight=item["maxWeight"],
            min_weight=item["minWeight"],
        )
        db.add(species)

    db.commit()
    logger.info(f"成功初始化 {len(species_list)} 条种族数据")
