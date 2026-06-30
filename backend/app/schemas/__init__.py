import uuid
from datetime import date, datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.domain.enums import (
    FarmStatus,
    GrowthStage,
    IndexType,
    IrrigationPriority,
    IrrigationStatus,
    JobStatus,
    JobType,
    Language,
    NotificationSeverity,
    NotificationType,
    PredictionType,
    ReportFormat,
    ReportType,
    SatelliteSource,
    UserRole,
)


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UserResponse(ORMModel):
    id: uuid.UUID
    email: str
    phone: Optional[str] = None
    full_name: str
    role: UserRole
    email_verified: bool
    phone_verified: bool
    preferred_language: Language
    avatar_url: Optional[str] = None
    is_active: bool
    created_at: datetime
    last_login_at: Optional[datetime] = None


class LoginResponse(TokenResponse):
    user: UserResponse


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=255)
    phone: Optional[str] = Field(default=None, max_length=20)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class OtpSendRequest(BaseModel):
    phone: str = Field(min_length=10, max_length=20)


class OtpVerifyRequest(BaseModel):
    phone: str
    otp: str = Field(min_length=6, max_length=6)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    password: str = Field(min_length=8, max_length=128)


class VerifyEmailRequest(BaseModel):
    token: str


class MessageResponse(BaseModel):
    message: str


class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=255)
    phone: Optional[str] = Field(default=None, max_length=20)
    preferred_language: Optional[Language] = None
    is_active: Optional[bool] = None
    role: Optional[UserRole] = None


class GeoJSONPolygon(BaseModel):
    type: str = "Polygon"
    coordinates: List[List[List[float]]]


class GeoJSONPoint(BaseModel):
    type: str = "Point"
    coordinates: List[float]


class FarmCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    description: Optional[str] = None
    state: str
    district: str
    village: str
    area_hectares: float = Field(ge=0)
    soil_properties: Dict[str, Any] = Field(default_factory=dict)
    boundary: Optional[GeoJSONPolygon] = None


class FarmUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=255)
    description: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    village: Optional[str] = None
    area_hectares: Optional[float] = Field(default=None, ge=0)
    soil_properties: Optional[Dict[str, Any]] = None
    status: Optional[FarmStatus] = None


class BoundaryRequest(BaseModel):
    boundary: GeoJSONPolygon


class FarmResponse(ORMModel):
    id: uuid.UUID
    owner_id: uuid.UUID
    name: str
    description: Optional[str] = None
    boundary: Optional[GeoJSONPolygon] = None
    centroid: Optional[GeoJSONPoint] = None
    area_hectares: float
    state: str
    district: str
    village: str
    soil_properties: Dict[str, Any] = Field(default_factory=dict)
    status: FarmStatus
    created_at: datetime
    updated_at: datetime


class CropTypeResponse(ORMModel):
    id: int
    name: str
    scientific_name: str
    growth_stages: List[Any] = Field(default_factory=list)
    water_requirement_base: float


class FarmCropCreateRequest(BaseModel):
    crop_type_id: int
    planting_date: date
    expected_harvest_date: Optional[date] = None
    current_growth_stage: GrowthStage = GrowthStage.SEEDLING
    area_hectares: float = Field(ge=0)


class FarmCropUpdateRequest(BaseModel):
    planting_date: Optional[date] = None
    expected_harvest_date: Optional[date] = None
    current_growth_stage: Optional[GrowthStage] = None
    area_hectares: Optional[float] = Field(default=None, ge=0)
    is_active: Optional[bool] = None


class FarmCropResponse(ORMModel):
    id: uuid.UUID
    farm_id: uuid.UUID
    crop_type_id: int
    crop_type: Optional[CropTypeResponse] = None
    planting_date: datetime
    expected_harvest_date: Optional[datetime] = None
    current_growth_stage: GrowthStage
    area_hectares: float
    is_active: bool
    created_at: datetime


class SatelliteIndexResponse(ORMModel):
    id: uuid.UUID
    satellite_image_id: uuid.UUID
    index_type: IndexType
    mean_value: float
    min_value: float
    max_value: float
    std_dev: float
    s3_layer_url: Optional[str] = None
    computed_at: datetime


class SatelliteImageResponse(ORMModel):
    id: uuid.UUID
    farm_id: uuid.UUID
    source: SatelliteSource
    acquisition_date: datetime
    cloud_cover_percent: float
    s3_raster_url: Optional[str] = None
    s3_thumbnail_url: Optional[str] = None
    processing_status: JobStatus
    job_id: Optional[uuid.UUID] = None
    indices: List[SatelliteIndexResponse] = Field(default_factory=list)
    created_at: datetime


class PredictionResponse(ORMModel):
    id: uuid.UUID
    farm_id: uuid.UUID
    satellite_image_id: Optional[uuid.UUID] = None
    prediction_type: PredictionType
    predicted_class: str
    confidence_score: float
    class_probabilities: Dict[str, float] = Field(default_factory=dict)
    model_version: str
    predicted_at: datetime


class ForecastDay(BaseModel):
    date: str
    temp_min: float
    temp_max: float
    humidity: float
    rainfall_mm: float
    rain_probability: float
    wind_speed_kmh: float
    condition: str


class WeatherRecordResponse(ORMModel):
    id: uuid.UUID
    farm_id: uuid.UUID
    recorded_at: datetime
    temperature_c: float
    humidity_percent: float
    rainfall_mm: float
    wind_speed_kmh: float
    wind_direction_deg: float
    et0_mm: float
    forecast_data: List[ForecastDay] = Field(default_factory=list)
    data_source: str


class IrrigationRecommendationResponse(ORMModel):
    id: uuid.UUID
    farm_id: uuid.UUID
    prediction_id: Optional[uuid.UUID] = None
    recommended_volume_liters: float
    recommended_duration_minutes: float
    recommended_start_time: datetime
    recommended_end_time: datetime
    priority: IrrigationPriority
    water_balance_mm: float
    reasoning: str
    status: IrrigationStatus
    created_at: datetime


class IrrigationStatusUpdate(BaseModel):
    status: IrrigationStatus


class NotificationResponse(ORMModel):
    id: uuid.UUID
    user_id: uuid.UUID
    farm_id: Optional[uuid.UUID] = None
    type: NotificationType
    title: str
    message: str
    severity: NotificationSeverity
    is_read: bool
    metadata: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime

    @classmethod
    def model_validate(cls, obj, **kwargs):
        if hasattr(obj, "metadata_"):
            data = {c.key: getattr(obj, c.key) for c in obj.__table__.columns}
            data["metadata"] = obj.metadata_ or {}
            return super().model_validate(data, **kwargs)
        return super().model_validate(obj, **kwargs)


class ReportGenerateRequest(BaseModel):
    farm_id: uuid.UUID
    format: ReportFormat
    report_type: ReportType
    parameters: Dict[str, Any] = Field(default_factory=dict)


class ReportResponse(ORMModel):
    id: uuid.UUID
    user_id: uuid.UUID
    farm_id: uuid.UUID
    format: ReportFormat
    report_type: ReportType
    s3_file_url: Optional[str] = None
    parameters: Dict[str, Any] = Field(default_factory=dict)
    status: JobStatus
    created_at: datetime


class JobResponse(ORMModel):
    id: uuid.UUID
    user_id: uuid.UUID
    farm_id: Optional[uuid.UUID] = None
    job_type: JobType
    status: JobStatus
    progress_percent: int
    error_message: Optional[str] = None
    result_summary: Dict[str, Any] = Field(default_factory=dict)
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    created_at: datetime


class ChatMessageRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    session_id: Optional[uuid.UUID] = None
    language: Language = Language.EN


class ChatMessageResponse(BaseModel):
    reply: str
    session_id: uuid.UUID


class ChatHistoryResponse(ORMModel):
    id: uuid.UUID
    user_id: uuid.UUID
    session_id: uuid.UUID
    role: str
    message: str
    language: str
    created_at: datetime


class DashboardSummaryResponse(BaseModel):
    total_farms: int
    total_area_hectares: float
    active_crops: int
    average_health_score: float
    stress_alerts: int
    pending_irrigation: int
    unread_notifications: int
    latest_ndvi: Optional[float] = None


class HealthOverviewResponse(BaseModel):
    farm_id: uuid.UUID
    farm_name: str
    health_score: float
    stress_level: str
    ndvi: float
    crop_type: str
    growth_stage: str


class WaterBalancePoint(BaseModel):
    date: str
    et0: float
    rainfall: float
    irrigation: float
    balance: float


class TimelinePoint(BaseModel):
    date: str
    ndvi: float
    stress: float


class AdminAnalyticsResponse(BaseModel):
    total_users: int
    active_users: int
    total_farms: int
    total_predictions: int
    satellite_images_processed: int
    reports_generated: int
    jobs_completed: int
    jobs_failed: int


class ActivityLogResponse(ORMModel):
    id: uuid.UUID
    user_id: uuid.UUID
    action: str
    resource_type: str
    resource_id: str
    details: Dict[str, Any] = Field(default_factory=dict)
    ip_address: Optional[str] = None
    created_at: datetime
    user: Optional[UserResponse] = None


class UnreadCountResponse(BaseModel):
    count: int


class RainPredictionResponse(BaseModel):
    probability: float
    expected_mm: float
    date: str
