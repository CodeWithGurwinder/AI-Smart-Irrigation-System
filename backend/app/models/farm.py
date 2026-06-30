import uuid
from datetime import date, datetime

from geoalchemy2 import Geometry
from sqlalchemy import Date, DateTime, Enum, Float, ForeignKey, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.domain.enums import FarmStatus, GrowthStage
from app.infrastructure.database import Base
from app.models.base import TimestampMixin, utcnow


class Farm(Base, TimestampMixin):
    __tablename__ = "farms"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    boundary = mapped_column(Geometry(geometry_type="POLYGON", srid=4326), nullable=True)
    centroid = mapped_column(Geometry(geometry_type="POINT", srid=4326), nullable=True)
    area_hectares: Mapped[float] = mapped_column(Float, default=0.0)
    state: Mapped[str] = mapped_column(String(100), nullable=False)
    district: Mapped[str] = mapped_column(String(100), nullable=False)
    village: Mapped[str] = mapped_column(String(100), nullable=False)
    soil_properties: Mapped[dict] = mapped_column(JSONB, default=dict)
    status: Mapped[FarmStatus] = mapped_column(Enum(FarmStatus), default=FarmStatus.ACTIVE)

    owner: Mapped["User"] = relationship(back_populates="farms")
    crops: Mapped[list["FarmCrop"]] = relationship(back_populates="farm", cascade="all, delete-orphan")
    satellite_images: Mapped[list["SatelliteImage"]] = relationship(
        back_populates="farm", cascade="all, delete-orphan"
    )
    weather_records: Mapped[list["WeatherRecord"]] = relationship(
        back_populates="farm", cascade="all, delete-orphan"
    )
    predictions: Mapped[list["Prediction"]] = relationship(
        back_populates="farm", cascade="all, delete-orphan"
    )
    irrigation_recommendations: Mapped[list["IrrigationRecommendation"]] = relationship(
        back_populates="farm", cascade="all, delete-orphan"
    )
    reports: Mapped[list["Report"]] = relationship(back_populates="farm", cascade="all, delete-orphan")
    notifications: Mapped[list["Notification"]] = relationship(back_populates="farm")
    jobs: Mapped[list["Job"]] = relationship(back_populates="farm", cascade="all, delete-orphan")


class CropType(Base):
    __tablename__ = "crop_types"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    scientific_name: Mapped[str] = mapped_column(String(100), nullable=False)
    growth_stages: Mapped[dict] = mapped_column(JSONB, default=list)
    kc_coefficients: Mapped[dict] = mapped_column(JSONB, default=dict)
    water_requirement_base: Mapped[float] = mapped_column(Float, default=0.0)

    farm_crops: Mapped[list["FarmCrop"]] = relationship(back_populates="crop_type")


class FarmCrop(Base):
    __tablename__ = "farm_crops"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    farm_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("farms.id", ondelete="CASCADE"), index=True
    )
    crop_type_id: Mapped[int] = mapped_column(ForeignKey("crop_types.id"), nullable=False)
    planting_date: Mapped[date] = mapped_column(Date, nullable=False)
    expected_harvest_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    current_growth_stage: Mapped[GrowthStage] = mapped_column(
        Enum(GrowthStage), default=GrowthStage.SEEDLING
    )
    area_hectares: Mapped[float] = mapped_column(Float, default=0.0)
    is_active: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, server_default=func.now()
    )

    farm: Mapped["Farm"] = relationship(back_populates="crops")
    crop_type: Mapped["CropType"] = relationship(back_populates="farm_crops")
