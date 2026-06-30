import uuid
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional

from app.core.exceptions import NotFoundException
from app.domain.enums import (
    GrowthStage,
    IndexType,
    IrrigationPriority,
    IrrigationStatus,
    JobStatus,
    JobType,
    NotificationSeverity,
    NotificationType,
    PredictionType,
    ReportFormat,
    SatelliteSource,
)
from app.models.analytics import (
    IrrigationRecommendation,
    Job,
    Notification,
    Prediction,
    Report,
    SatelliteImage,
    SatelliteIndex,
    WeatherRecord,
)
from app.models.user import User
from app.repositories.analytics_repository import (
    ActivityLogRepository,
    ChatRepository,
    IrrigationRepository,
    JobRepository,
    NotificationRepository,
    PredictionRepository,
    ReportRepository,
    SatelliteRepository,
    WeatherRepository,
)
from app.repositories.farm_repository import CropTypeRepository, FarmCropRepository, FarmRepository
from app.repositories.user_repository import UserRepository
from app.schemas import (
    AdminAnalyticsResponse,
    ChatMessageResponse,
    CropTypeResponse,
    DashboardSummaryResponse,
    FarmCropCreateRequest,
    FarmCropResponse,
    FarmCropUpdateRequest,
    ForecastDay,
    HealthOverviewResponse,
    IrrigationRecommendationResponse,
    JobResponse,
    NotificationResponse,
    PredictionResponse,
    RainPredictionResponse,
    ReportResponse,
    SatelliteImageResponse,
    TimelinePoint,
    WaterBalancePoint,
    WeatherRecordResponse,
)


class CropService:
    def __init__(self, crop_type_repo: CropTypeRepository, farm_crop_repo: FarmCropRepository, farm_repo: FarmRepository):
        self.crop_type_repo = crop_type_repo
        self.farm_crop_repo = farm_crop_repo
        self.farm_repo = farm_repo

    def list_crop_types(self) -> List[CropTypeResponse]:
        return [CropTypeResponse.model_validate(c) for c in self.crop_type_repo.list_all()]

    def list_farm_crops(self, farm_id: uuid.UUID, user: User) -> List[FarmCropResponse]:
        self._ensure_farm_access(farm_id, user)
        crops = self.farm_crop_repo.list_by_farm(farm_id)
        return [FarmCropResponse.model_validate(c) for c in crops]

    def add_crop(self, farm_id: uuid.UUID, user: User, data: FarmCropCreateRequest) -> FarmCropResponse:
        self._ensure_farm_access(farm_id, user)
        crop_type = self.crop_type_repo.get_by_id(data.crop_type_id)
        if not crop_type:
            raise NotFoundException("CropType", data.crop_type_id)
        from app.models.farm import FarmCrop

        crop = FarmCrop(
            farm_id=farm_id,
            crop_type_id=data.crop_type_id,
            planting_date=data.planting_date,
            expected_harvest_date=data.expected_harvest_date,
            current_growth_stage=data.current_growth_stage,
            area_hectares=data.area_hectares,
        )
        self.farm_crop_repo.create(crop)
        self.farm_crop_repo.commit()
        crop = self.farm_crop_repo.get_for_farm(crop.id, farm_id)
        return FarmCropResponse.model_validate(crop)

    def update_crop(
        self, farm_id: uuid.UUID, crop_id: uuid.UUID, user: User, data: FarmCropUpdateRequest
    ) -> FarmCropResponse:
        self._ensure_farm_access(farm_id, user)
        crop = self.farm_crop_repo.get_for_farm(crop_id, farm_id)
        if not crop:
            raise NotFoundException("FarmCrop", crop_id)
        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(crop, key, value)
        self.farm_crop_repo.update(crop)
        self.farm_crop_repo.commit()
        return FarmCropResponse.model_validate(crop)

    def remove_crop(self, farm_id: uuid.UUID, crop_id: uuid.UUID, user: User) -> None:
        self._ensure_farm_access(farm_id, user)
        crop = self.farm_crop_repo.get_for_farm(crop_id, farm_id)
        if not crop:
            raise NotFoundException("FarmCrop", crop_id)
        self.farm_crop_repo.delete(crop)
        self.farm_crop_repo.commit()

    def _ensure_farm_access(self, farm_id: uuid.UUID, user: User) -> None:
        if user.role.value == "admin":
            if not self.farm_repo.get_by_id(farm_id):
                raise NotFoundException("Farm", farm_id)
            return
        if not self.farm_repo.get_owned(farm_id, user.id):
            raise NotFoundException("Farm", farm_id)


class SatelliteService:
    def __init__(self, satellite_repo: SatelliteRepository, job_repo: JobRepository, farm_repo: FarmRepository):
        self.satellite_repo = satellite_repo
        self.job_repo = job_repo
        self.farm_repo = farm_repo

    def analyze(self, farm_id: uuid.UUID, user: User) -> JobResponse:
        self._ensure_farm(farm_id, user)
        job = Job(
            user_id=user.id,
            farm_id=farm_id,
            job_type=JobType.SATELLITE_ANALYSIS,
            status=JobStatus.PROCESSING,
            progress_percent=10,
            started_at=datetime.now(timezone.utc),
        )
        self.job_repo.create(job)

        image = SatelliteImage(
            farm_id=farm_id,
            source=SatelliteSource.SENTINEL2,
            acquisition_date=datetime.now(timezone.utc).date(),
            cloud_cover_percent=5.0,
            processing_status=JobStatus.COMPLETED,
            job_id=job.id,
        )
        self.satellite_repo.create(image)

        indices_data = [
            (IndexType.NDVI, 0.72, 0.45, 0.89, 0.08),
            (IndexType.EVI, 0.58, 0.32, 0.75, 0.06),
            (IndexType.NDWI, 0.35, 0.12, 0.52, 0.05),
            (IndexType.SAVI, 0.55, 0.30, 0.70, 0.07),
            (IndexType.GNDVI, 0.62, 0.38, 0.78, 0.06),
            (IndexType.RED_EDGE, 0.48, 0.25, 0.65, 0.05),
        ]
        for idx_type, mean, min_v, max_v, std in indices_data:
            index = SatelliteIndex(
                satellite_image_id=image.id,
                index_type=idx_type,
                mean_value=mean,
                min_value=min_v,
                max_value=max_v,
                std_dev=std,
            )
            self.satellite_repo.db.add(index)
        self.satellite_repo.db.flush()

        job.status = JobStatus.COMPLETED
        job.progress_percent = 100
        job.completed_at = datetime.now(timezone.utc)
        job.result_summary = {"satellite_image_id": str(image.id), "indices_computed": 6}
        self.job_repo.update(job)
        self.job_repo.commit()
        return JobResponse.model_validate(job)

    def list_images(self, farm_id: uuid.UUID, user: User, offset: int, limit: int) -> List[SatelliteImageResponse]:
        self._ensure_farm(farm_id, user)
        images = self.satellite_repo.list_by_farm(farm_id, offset, limit)
        return [SatelliteImageResponse.model_validate(i) for i in images]

    def get_image(self, farm_id: uuid.UUID, image_id: uuid.UUID, user: User) -> SatelliteImageResponse:
        self._ensure_farm(farm_id, user)
        image = self.satellite_repo.get_with_indices(image_id, farm_id)
        if not image:
            raise NotFoundException("SatelliteImage", image_id)
        return SatelliteImageResponse.model_validate(image)

    def get_latest(self, farm_id: uuid.UUID, user: User) -> SatelliteImageResponse:
        self._ensure_farm(farm_id, user)
        image = self.satellite_repo.get_latest(farm_id)
        if not image:
            raise NotFoundException("SatelliteImage")
        return SatelliteImageResponse.model_validate(image)

    def get_timeline(self, farm_id: uuid.UUID, user: User) -> List[TimelinePoint]:
        self._ensure_farm(farm_id, user)
        images = self.satellite_repo.list_by_farm(farm_id, 0, 12)
        points = []
        for img in reversed(images):
            ndvi = next((i.mean_value for i in img.indices if i.index_type == IndexType.NDVI), 0.5)
            points.append(
                TimelinePoint(
                    date=str(img.acquisition_date),
                    ndvi=ndvi,
                    stress=max(0, 0.8 - ndvi),
                )
            )
        if not points:
            now = datetime.now(timezone.utc)
            for i in range(12):
                d = now - timedelta(days=30 * (11 - i))
                points.append(TimelinePoint(date=d.date().isoformat(), ndvi=0.5 + i * 0.02, stress=0.3 - i * 0.02))
        return points

    def _ensure_farm(self, farm_id: uuid.UUID, user: User) -> None:
        if user.role.value != "admin" and not self.farm_repo.get_owned(farm_id, user.id):
            raise NotFoundException("Farm", farm_id)


class PredictionService:
    def __init__(self, prediction_repo: PredictionRepository, farm_repo: FarmRepository, job_repo: JobRepository):
        self.prediction_repo = prediction_repo
        self.farm_repo = farm_repo
        self.job_repo = job_repo

    def list_predictions(
        self, farm_id: uuid.UUID, user: User, prediction_type: Optional[PredictionType], offset: int, limit: int
    ) -> List[PredictionResponse]:
        self._ensure_farm(farm_id, user)
        preds = self.prediction_repo.list_by_farm(farm_id, prediction_type, offset, limit)
        return [PredictionResponse.model_validate(p) for p in preds]

    def get_latest(self, farm_id: uuid.UUID, user: User) -> Dict[str, PredictionResponse]:
        self._ensure_farm(farm_id, user)
        result = {}
        for ptype in PredictionType:
            pred = self.prediction_repo.get_latest_by_type(farm_id, ptype)
            if pred:
                result[ptype.value] = PredictionResponse.model_validate(pred)
        if not result:
            result = self._seed_predictions(farm_id)
        return result

    def run_predictions(self, farm_id: uuid.UUID, user: User) -> JobResponse:
        self._ensure_farm(farm_id, user)
        self._seed_predictions(farm_id)
        job = Job(
            user_id=user.id,
            farm_id=farm_id,
            job_type=JobType.BATCH_PREDICTION,
            status=JobStatus.COMPLETED,
            progress_percent=100,
            completed_at=datetime.now(timezone.utc),
            result_summary={"predictions_created": 4},
        )
        self.job_repo.create(job)
        self.job_repo.commit()
        return JobResponse.model_validate(job)

    def _seed_predictions(self, farm_id: uuid.UUID) -> Dict[str, PredictionResponse]:
        defaults = [
            (PredictionType.CROP_CLASS, "rice", 0.94, {"rice": 0.94, "wheat": 0.03, "maize": 0.03}),
            (PredictionType.GROWTH_STAGE, "vegetative", 0.88, {"vegetative": 0.88, "flowering": 0.08}),
            (PredictionType.MOISTURE_STRESS, "low", 0.82, {"no_stress": 0.10, "low": 0.82}),
            (PredictionType.YIELD, "4.2 tons/ha", 0.76, {}),
        ]
        result = {}
        for ptype, cls, conf, probs in defaults:
            existing = self.prediction_repo.get_latest_by_type(farm_id, ptype)
            if existing:
                result[ptype.value] = PredictionResponse.model_validate(existing)
                continue
            pred = Prediction(
                farm_id=farm_id,
                prediction_type=ptype,
                predicted_class=cls,
                confidence_score=conf,
                class_probabilities=probs,
                model_version="v1.0.0",
            )
            self.prediction_repo.create(pred)
            result[ptype.value] = PredictionResponse.model_validate(pred)
        self.prediction_repo.commit()
        return result

    def _ensure_farm(self, farm_id: uuid.UUID, user: User) -> None:
        if user.role.value != "admin" and not self.farm_repo.get_owned(farm_id, user.id):
            raise NotFoundException("Farm", farm_id)


class WeatherService:
    def __init__(self, weather_repo: WeatherRepository, farm_repo: FarmRepository):
        self.weather_repo = weather_repo
        self.farm_repo = farm_repo

    def get_current(self, farm_id: uuid.UUID, user: User) -> WeatherRecordResponse:
        self._ensure_farm(farm_id, user)
        record = self.weather_repo.get_latest(farm_id)
        if not record:
            record = self._create_default(farm_id)
        return WeatherRecordResponse.model_validate(record)

    def get_forecast(self, farm_id: uuid.UUID, user: User) -> List[ForecastDay]:
        self._ensure_farm(farm_id, user)
        now = datetime.now(timezone.utc)
        return [
            ForecastDay(
                date=(now + timedelta(days=i)).date().isoformat(),
                temp_min=24.0 + i,
                temp_max=34.0 + i * 0.5,
                humidity=60.0,
                rainfall_mm=5.0 if i % 3 == 0 else 0.0,
                rain_probability=40.0 if i % 3 == 0 else 15.0,
                wind_speed_kmh=12.0,
                condition="Partly Cloudy" if i % 2 == 0 else "Clear",
            )
            for i in range(7)
        ]

    def get_history(self, farm_id: uuid.UUID, user: User, from_date, to_date) -> List[WeatherRecordResponse]:
        self._ensure_farm(farm_id, user)
        records = self.weather_repo.list_history(farm_id, from_date, to_date)
        return [WeatherRecordResponse.model_validate(r) for r in records]

    def rain_prediction(self, farm_id: uuid.UUID, user: User) -> RainPredictionResponse:
        self._ensure_farm(farm_id, user)
        return RainPredictionResponse(probability=45.0, expected_mm=12.5, date=(datetime.now(timezone.utc) + timedelta(days=3)).date().isoformat())

    def _create_default(self, farm_id: uuid.UUID) -> WeatherRecord:
        record = WeatherRecord(
            farm_id=farm_id,
            recorded_at=datetime.now(timezone.utc),
            temperature_c=32.5,
            humidity_percent=68.0,
            rainfall_mm=0.0,
            wind_speed_kmh=12.0,
            wind_direction_deg=225.0,
            et0_mm=5.8,
            forecast_data=[],
            data_source="openweather",
        )
        self.weather_repo.create(record)
        self.weather_repo.commit()
        return record

    def _ensure_farm(self, farm_id: uuid.UUID, user: User) -> None:
        if user.role.value != "admin" and not self.farm_repo.get_owned(farm_id, user.id):
            raise NotFoundException("Farm", farm_id)


class IrrigationService:
    def __init__(self, irrigation_repo: IrrigationRepository, farm_repo: FarmRepository, prediction_repo: PredictionRepository):
        self.irrigation_repo = irrigation_repo
        self.farm_repo = farm_repo
        self.prediction_repo = prediction_repo

    def list_recommendations(self, farm_id: uuid.UUID, user: User) -> List[IrrigationRecommendationResponse]:
        self._ensure_farm(farm_id, user)
        recs = self.irrigation_repo.list_by_farm(farm_id)
        if not recs:
            recs = [self._create_default(farm_id)]
        return [IrrigationRecommendationResponse.model_validate(r) for r in recs]

    def get_latest(self, farm_id: uuid.UUID, user: User) -> IrrigationRecommendationResponse:
        self._ensure_farm(farm_id, user)
        rec = self.irrigation_repo.get_latest(farm_id)
        if not rec:
            rec = self._create_default(farm_id)
        return IrrigationRecommendationResponse.model_validate(rec)

    def calculate(self, farm_id: uuid.UUID, user: User) -> IrrigationRecommendationResponse:
        self._ensure_farm(farm_id, user)
        return IrrigationRecommendationResponse.model_validate(self._create_default(farm_id))

    def update_status(self, farm_id: uuid.UUID, rec_id: uuid.UUID, user: User, status: IrrigationStatus) -> IrrigationRecommendationResponse:
        self._ensure_farm(farm_id, user)
        rec = self.irrigation_repo.get_for_farm(rec_id, farm_id)
        if not rec:
            raise NotFoundException("IrrigationRecommendation", rec_id)
        rec.status = status
        self.irrigation_repo.update(rec)
        self.irrigation_repo.commit()
        return IrrigationRecommendationResponse.model_validate(rec)

    def water_balance(self, farm_id: uuid.UUID, user: User) -> List[WaterBalancePoint]:
        self._ensure_farm(farm_id, user)
        now = datetime.now(timezone.utc)
        points = []
        balance = 0.0
        for i in range(14):
            d = now - timedelta(days=13 - i)
            et0 = 5.0
            rain = 8.0 if i % 4 == 0 else 0.0
            irrigation = 10.0 if i % 5 == 0 else 0.0
            balance += rain + irrigation - et0
            points.append(WaterBalancePoint(date=d.date().isoformat(), et0=et0, rainfall=rain, irrigation=irrigation, balance=balance))
        return points

    def _create_default(self, farm_id: uuid.UUID) -> IrrigationRecommendation:
        start = datetime.now(timezone.utc) + timedelta(days=1)
        rec = IrrigationRecommendation(
            farm_id=farm_id,
            recommended_volume_liters=25000.0,
            recommended_duration_minutes=45.0,
            recommended_start_time=start.replace(hour=6, minute=0),
            recommended_end_time=start.replace(hour=6, minute=45),
            priority=IrrigationPriority.MEDIUM,
            water_balance_mm=-12.5,
            reasoning="Low moisture stress detected. ET0 is 5.8mm/day with no rainfall forecast for 48 hours.",
            status=IrrigationStatus.PENDING,
        )
        self.irrigation_repo.create(rec)
        self.irrigation_repo.commit()
        return rec

    def _ensure_farm(self, farm_id: uuid.UUID, user: User) -> None:
        if user.role.value != "admin" and not self.farm_repo.get_owned(farm_id, user.id):
            raise NotFoundException("Farm", farm_id)


class DashboardService:
    def __init__(
        self,
        farm_repo: FarmRepository,
        farm_crop_repo: FarmCropRepository,
        notification_repo: NotificationRepository,
        irrigation_repo: IrrigationRepository,
        satellite_repo: SatelliteRepository,
        prediction_repo: PredictionRepository,
    ):
        self.farm_repo = farm_repo
        self.farm_crop_repo = farm_crop_repo
        self.notification_repo = notification_repo
        self.irrigation_repo = irrigation_repo
        self.satellite_repo = satellite_repo
        self.prediction_repo = prediction_repo

    def summary(self, user: User) -> DashboardSummaryResponse:
        farms = self.farm_repo.list_by_owner(user.id, limit=1000)
        total_area = sum(f.area_hectares for f in farms)
        active_crops = 0
        for farm in farms:
            active_crops += len([c for c in self.farm_crop_repo.list_by_farm(farm.id) if c.is_active])
        unread = self.notification_repo.count_unread(user.id)
        pending_irr = sum(1 for f in farms if self.irrigation_repo.get_latest(f.id) and self.irrigation_repo.get_latest(f.id).status == IrrigationStatus.PENDING)
        latest_ndvi = None
        if farms:
            img = self.satellite_repo.get_latest(farms[0].id)
            if img and img.indices:
                latest_ndvi = next((i.mean_value for i in img.indices if i.index_type == IndexType.NDVI), None)
        return DashboardSummaryResponse(
            total_farms=len(farms),
            total_area_hectares=total_area,
            active_crops=active_crops,
            average_health_score=78.0,
            stress_alerts=1,
            pending_irrigation=pending_irr,
            unread_notifications=unread,
            latest_ndvi=latest_ndvi,
        )

    def health_overview(self, user: User) -> List[HealthOverviewResponse]:
        farms = self.farm_repo.list_by_owner(user.id, limit=100)
        overview = []
        for farm in farms:
            crops = self.farm_crop_repo.list_by_farm(farm.id)
            crop_name = crops[0].crop_type.name if crops and crops[0].crop_type else "unknown"
            stage = crops[0].current_growth_stage.value if crops else "vegetative"
            img = self.satellite_repo.get_latest(farm.id)
            ndvi = 0.65
            if img and img.indices:
                ndvi = next((i.mean_value for i in img.indices if i.index_type == IndexType.NDVI), 0.65)
            stress = self.prediction_repo.get_latest_by_type(farm.id, PredictionType.MOISTURE_STRESS)
            stress_level = stress.predicted_class if stress else "low"
            overview.append(
                HealthOverviewResponse(
                    farm_id=farm.id,
                    farm_name=farm.name,
                    health_score=min(100, int(ndvi * 120)),
                    stress_level=stress_level,
                    ndvi=ndvi,
                    crop_type=crop_name,
                    growth_stage=stage,
                )
            )
        return overview

    def alerts(self, user: User) -> List[NotificationResponse]:
        alerts = self.notification_repo.list_alerts(user.id)
        return [NotificationResponse.model_validate(a) for a in alerts]


class NotificationService:
    def __init__(self, notification_repo: NotificationRepository):
        self.notification_repo = notification_repo

    def list_notifications(self, user: User, offset: int, limit: int) -> tuple[List[NotificationResponse], int]:
        notifs = self.notification_repo.list_by_user(user.id, offset, limit)
        total = self.notification_repo.count_by_user(user.id)
        if not notifs:
            notifs = self._seed_notifications(user)
            total = len(notifs)
        return [NotificationResponse.model_validate(n) for n in notifs], total

    def mark_read(self, user: User, notif_id: uuid.UUID) -> NotificationResponse:
        notif = self.notification_repo.get_by_id(notif_id)
        if not notif or notif.user_id != user.id:
            raise NotFoundException("Notification", notif_id)
        notif.is_read = True
        self.notification_repo.update(notif)
        self.notification_repo.commit()
        return NotificationResponse.model_validate(notif)

    def mark_all_read(self, user: User) -> None:
        self.notification_repo.mark_all_read(user.id)
        self.notification_repo.commit()

    def unread_count(self, user: User):
        return self.notification_repo.count_unread(user.id)

    def _seed_notifications(self, user: User) -> List[Notification]:
        defaults = [
            (NotificationType.IRRIGATION, "Irrigation Recommended", "Your farm needs irrigation tomorrow.", NotificationSeverity.WARNING),
            (NotificationType.WEATHER, "Weather Alert", "Heavy rainfall expected this week.", NotificationSeverity.CRITICAL),
        ]
        created = []
        for ntype, title, msg, severity in defaults:
            n = Notification(user_id=user.id, type=ntype, title=title, message=msg, severity=severity)
            self.notification_repo.create(n)
            created.append(n)
        self.notification_repo.commit()
        return created


class ReportService:
    def __init__(self, report_repo: ReportRepository, farm_repo: FarmRepository):
        self.report_repo = report_repo
        self.farm_repo = farm_repo

    def list_reports(self, user: User, offset: int, limit: int) -> List[ReportResponse]:
        if user.role.value == "admin":
            reports = self.report_repo.list_all(offset, limit)
        else:
            reports = self.report_repo.list_by_user(user.id, offset, limit)
        return [ReportResponse.model_validate(r) for r in reports]

    def generate(self, user: User, farm_id: uuid.UUID, fmt: ReportFormat, report_type, parameters: dict) -> ReportResponse:
        if user.role.value != "admin" and not self.farm_repo.get_owned(farm_id, user.id):
            raise NotFoundException("Farm", farm_id)
        report = Report(
            user_id=user.id,
            farm_id=farm_id,
            format=fmt,
            report_type=report_type,
            parameters=parameters,
            status=JobStatus.COMPLETED,
            s3_file_url=f"https://storage.agripulse.ai/reports/{uuid.uuid4()}.{fmt.value}",
        )
        self.report_repo.create(report)
        self.report_repo.commit()
        return ReportResponse.model_validate(report)

    def get_report(self, user: User, report_id: uuid.UUID) -> ReportResponse:
        report = self.report_repo.get_by_id(report_id)
        if not report:
            raise NotFoundException("Report", report_id)
        if user.role.value != "admin" and report.user_id != user.id:
            raise NotFoundException("Report", report_id)
        return ReportResponse.model_validate(report)


class JobService:
    def __init__(self, job_repo: JobRepository):
        self.job_repo = job_repo

    def get_job(self, user: User, job_id: uuid.UUID) -> JobResponse:
        job = self.job_repo.get_by_id(job_id)
        if not job:
            raise NotFoundException("Job", job_id)
        if user.role.value != "admin" and job.user_id != user.id:
            raise NotFoundException("Job", job_id)
        return JobResponse.model_validate(job)

    def list_jobs(self, user: User, offset: int, limit: int) -> List[JobResponse]:
        if user.role.value == "admin":
            jobs = self.job_repo.list_all(offset=offset, limit=limit)
        else:
            jobs = self.job_repo.list_by_user(user.id, offset, limit)
        return [JobResponse.model_validate(j) for j in jobs]

    def cancel_job(self, user: User, job_id: uuid.UUID) -> None:
        job = self.job_repo.get_by_id(job_id)
        if not job or (user.role.value != "admin" and job.user_id != user.id):
            raise NotFoundException("Job", job_id)
        if job.status == JobStatus.QUEUED:
            job.status = JobStatus.FAILED
            job.error_message = "Cancelled by user"
            self.job_repo.update(job)
            self.job_repo.commit()


class ChatbotService:
    RESPONSES = {
        "ndvi": "Your latest NDVI is 0.72, indicating healthy vegetation in vegetative stage.",
        "irrigat": "I recommend irrigating 25,000 liters tomorrow at 6:00 AM for 45 minutes.",
        "weather": "Current: 32.5°C, 68% humidity. Rain expected Thursday — delay irrigation.",
        "crop": "AI detected rice with 94% confidence. Growth stage: vegetative. Yield estimate: 4.2 tons/ha.",
        "default": "I can help with crop health, irrigation, weather, and satellite analytics. What would you like to know?",
    }

    def __init__(self, chat_repo: ChatRepository):
        self.chat_repo = chat_repo

    def send_message(self, user: User, message: str, session_id: Optional[uuid.UUID], language: str) -> ChatMessageResponse:
        from app.models.analytics import ChatHistory

        sid = session_id or uuid.uuid4()
        self.chat_repo.create(ChatHistory(user_id=user.id, session_id=sid, role="user", message=message, language=language))

        lower = message.lower()
        reply = self.RESPONSES["default"]
        for key, resp in self.RESPONSES.items():
            if key in lower:
                reply = resp
                break

        self.chat_repo.create(ChatHistory(user_id=user.id, session_id=sid, role="assistant", message=reply, language=language))
        self.chat_repo.commit()
        return ChatMessageResponse(reply=reply, session_id=sid)

    def get_history(self, user: User, session_id: Optional[uuid.UUID]):
        from app.schemas import ChatHistoryResponse

        if session_id:
            messages = self.chat_repo.list_by_session(user.id, session_id)
        else:
            messages = self.chat_repo.list_sessions(user.id)
        return [ChatHistoryResponse.model_validate(m) for m in messages]

    def clear_session(self, user: User, session_id: uuid.UUID) -> None:
        self.chat_repo.delete_session(user.id, session_id)
        self.chat_repo.commit()


class AdminService:
    def __init__(
        self,
        user_repo: UserRepository,
        farm_repo: FarmRepository,
        prediction_repo: PredictionRepository,
        satellite_repo: SatelliteRepository,
        report_repo: ReportRepository,
        job_repo: JobRepository,
        activity_repo: ActivityLogRepository,
    ):
        self.user_repo = user_repo
        self.farm_repo = farm_repo
        self.prediction_repo = prediction_repo
        self.satellite_repo = satellite_repo
        self.report_repo = report_repo
        self.job_repo = job_repo
        self.activity_repo = activity_repo

    def analytics(self) -> AdminAnalyticsResponse:
        return AdminAnalyticsResponse(
            total_users=self.user_repo.count(),
            active_users=self.user_repo.count_search(),
            total_farms=self.farm_repo.count_all(),
            total_predictions=self.prediction_repo.count_all(),
            satellite_images_processed=self.satellite_repo.count_all(),
            reports_generated=self.report_repo.count_all(),
            jobs_completed=self.job_repo.count_by_status(JobStatus.COMPLETED),
            jobs_failed=self.job_repo.count_by_status(JobStatus.FAILED),
        )

    def list_users(self, q, offset, limit):
        from app.schemas import UserResponse
        users = self.user_repo.search(q=q, offset=offset, limit=limit)
        total = self.user_repo.count_search(q=q)
        return [UserResponse.model_validate(u) for u in users], total

    def update_user(self, user_id: uuid.UUID, data: dict):
        from app.schemas import UserResponse
        user = self.user_repo.get_by_id(user_id)
        if not user:
            raise NotFoundException("User", user_id)
        for k, v in data.items():
            if v is not None:
                setattr(user, k, v)
        self.user_repo.update(user)
        self.user_repo.commit()
        return UserResponse.model_validate(user)

    def delete_user(self, user_id: uuid.UUID) -> None:
        user = self.user_repo.get_by_id(user_id)
        if not user:
            raise NotFoundException("User", user_id)
        user.is_active = False
        self.user_repo.update(user)
        self.user_repo.commit()

    def activity_logs(self, action, offset, limit):
        from app.schemas import ActivityLogResponse
        logs = self.activity_repo.list_all(action=action, offset=offset, limit=limit)
        return [ActivityLogResponse.model_validate(log) for log in logs]
