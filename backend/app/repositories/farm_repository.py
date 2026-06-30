import uuid
from typing import List, Optional

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.domain.enums import FarmStatus
from app.models.farm import CropType, Farm, FarmCrop
from app.repositories.base import BaseRepository


class FarmRepository(BaseRepository[Farm]):
    def __init__(self, db: Session):
        super().__init__(db, Farm)

    def list_by_owner(
        self,
        owner_id: uuid.UUID,
        q: Optional[str] = None,
        status: Optional[FarmStatus] = None,
        offset: int = 0,
        limit: int = 20,
    ) -> List[Farm]:
        stmt = select(Farm).where(Farm.owner_id == owner_id)
        if q:
            pattern = f"%{q}%"
            stmt = stmt.where(
                or_(
                    Farm.name.ilike(pattern),
                    Farm.district.ilike(pattern),
                    Farm.village.ilike(pattern),
                )
            )
        if status:
            stmt = stmt.where(Farm.status == status)
        stmt = stmt.order_by(Farm.created_at.desc()).offset(offset).limit(limit)
        return list(self.db.scalars(stmt).all())

    def count_by_owner(
        self,
        owner_id: uuid.UUID,
        q: Optional[str] = None,
        status: Optional[FarmStatus] = None,
    ) -> int:
        stmt = select(func.count()).select_from(Farm).where(Farm.owner_id == owner_id)
        if q:
            pattern = f"%{q}%"
            stmt = stmt.where(
                or_(
                    Farm.name.ilike(pattern),
                    Farm.district.ilike(pattern),
                    Farm.village.ilike(pattern),
                )
            )
        if status:
            stmt = stmt.where(Farm.status == status)
        return self.db.scalar(stmt) or 0

    def list_all(
        self,
        q: Optional[str] = None,
        offset: int = 0,
        limit: int = 20,
    ) -> List[Farm]:
        stmt = select(Farm)
        if q:
            pattern = f"%{q}%"
            stmt = stmt.where(
                or_(
                    Farm.name.ilike(pattern),
                    Farm.district.ilike(pattern),
                    Farm.village.ilike(pattern),
                )
            )
        stmt = stmt.order_by(Farm.created_at.desc()).offset(offset).limit(limit)
        return list(self.db.scalars(stmt).all())

    def count_all(self, q: Optional[str] = None) -> int:
        stmt = select(func.count()).select_from(Farm)
        if q:
            pattern = f"%{q}%"
            stmt = stmt.where(
                or_(
                    Farm.name.ilike(pattern),
                    Farm.district.ilike(pattern),
                    Farm.village.ilike(pattern),
                )
            )
        return self.db.scalar(stmt) or 0

    def get_owned(self, farm_id: uuid.UUID, owner_id: uuid.UUID) -> Optional[Farm]:
        stmt = select(Farm).where(Farm.id == farm_id, Farm.owner_id == owner_id)
        return self.db.scalar(stmt)


class CropTypeRepository(BaseRepository[CropType]):
    def __init__(self, db: Session):
        super().__init__(db, CropType)

    def get_by_name(self, name: str) -> Optional[CropType]:
        stmt = select(CropType).where(CropType.name == name)
        return self.db.scalar(stmt)

    def list_all(self, offset: int = 0, limit: int = 100) -> List[CropType]:
        stmt = select(CropType).order_by(CropType.id).offset(offset).limit(limit)
        return list(self.db.scalars(stmt).all())


class FarmCropRepository(BaseRepository[FarmCrop]):
    def __init__(self, db: Session):
        super().__init__(db, FarmCrop)

    def list_by_farm(self, farm_id: uuid.UUID) -> List[FarmCrop]:
        stmt = (
            select(FarmCrop)
            .options(joinedload(FarmCrop.crop_type))
            .where(FarmCrop.farm_id == farm_id)
            .order_by(FarmCrop.created_at.desc())
        )
        return list(self.db.scalars(stmt).unique().all())

    def get_for_farm(self, crop_id: uuid.UUID, farm_id: uuid.UUID) -> Optional[FarmCrop]:
        stmt = (
            select(FarmCrop)
            .options(joinedload(FarmCrop.crop_type))
            .where(FarmCrop.id == crop_id, FarmCrop.farm_id == farm_id)
        )
        return self.db.scalar(stmt)
