import uuid
from datetime import datetime
from typing import List, Optional

from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.domain.enums import JobStatus, JobType, NotificationType, PredictionType
from app.models.analytics import (
    ActivityLog,
    ChatHistory,
    IrrigationRecommendation,
    Job,
    Notification,
    Prediction,
    Report,
    SatelliteImage,
    SatelliteIndex,
    WeatherRecord,
)
from app.repositories.base import BaseRepository


class SatelliteRepository(BaseRepository[SatelliteImage]):
    def __init__(self, db: Session):
        super().__init__(db, SatelliteImage)

    def list_by_farm(
        self, farm_id: uuid.UUID, offset: int = 0, limit: int = 20
    ) -> List[SatelliteImage]:
        stmt = (
            select(SatelliteImage)
            .options(joinedload(SatelliteImage.indices))
            .where(SatelliteImage.farm_id == farm_id)
            .order_by(SatelliteImage.acquisition_date.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.db.scalars(stmt).unique().all())

    def get_with_indices(self, image_id: uuid.UUID, farm_id: uuid.UUID) -> Optional[SatelliteImage]:
        stmt = (
            select(SatelliteImage)
            .options(joinedload(SatelliteImage.indices))
            .where(SatelliteImage.id == image_id, SatelliteImage.farm_id == farm_id)
        )
        return self.db.scalar(stmt)

    def get_latest(self, farm_id: uuid.UUID) -> Optional[SatelliteImage]:
        stmt = (
            select(SatelliteImage)
            .options(joinedload(SatelliteImage.indices))
            .where(SatelliteImage.farm_id == farm_id)
            .order_by(SatelliteImage.acquisition_date.desc())
            .limit(1)
        )
        return self.db.scalar(stmt)

    def list_all(self, offset: int = 0, limit: int = 20) -> List[SatelliteImage]:
        stmt = (
            select(SatelliteImage)
            .options(joinedload(SatelliteImage.indices))
            .order_by(SatelliteImage.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.db.scalars(stmt).unique().all())

    def count_all(self) -> int:
        return self.db.scalar(select(func.count()).select_from(SatelliteImage)) or 0


class PredictionRepository(BaseRepository[Prediction]):
    def __init__(self, db: Session):
        super().__init__(db, Prediction)

    def list_by_farm(
        self,
        farm_id: uuid.UUID,
        prediction_type: Optional[PredictionType] = None,
        offset: int = 0,
        limit: int = 20,
    ) -> List[Prediction]:
        stmt = select(Prediction).where(Prediction.farm_id == farm_id)
        if prediction_type:
            stmt = stmt.where(Prediction.prediction_type == prediction_type)
        stmt = stmt.order_by(Prediction.predicted_at.desc()).offset(offset).limit(limit)
        return list(self.db.scalars(stmt).all())

    def get_latest_by_type(self, farm_id: uuid.UUID, prediction_type: PredictionType) -> Optional[Prediction]:
        stmt = (
            select(Prediction)
            .where(Prediction.farm_id == farm_id, Prediction.prediction_type == prediction_type)
            .order_by(Prediction.predicted_at.desc())
            .limit(1)
        )
        return self.db.scalar(stmt)

    def list_all(self, offset: int = 0, limit: int = 20) -> List[Prediction]:
        stmt = (
            select(Prediction)
            .order_by(Prediction.predicted_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.db.scalars(stmt).all())

    def count_all(self) -> int:
        return self.db.scalar(select(func.count()).select_from(Prediction)) or 0


class WeatherRepository(BaseRepository[WeatherRecord]):
    def __init__(self, db: Session):
        super().__init__(db, WeatherRecord)

    def get_latest(self, farm_id: uuid.UUID) -> Optional[WeatherRecord]:
        stmt = (
            select(WeatherRecord)
            .where(WeatherRecord.farm_id == farm_id)
            .order_by(WeatherRecord.recorded_at.desc())
            .limit(1)
        )
        return self.db.scalar(stmt)

    def list_history(
        self,
        farm_id: uuid.UUID,
        from_date: Optional[datetime] = None,
        to_date: Optional[datetime] = None,
        limit: int = 100,
    ) -> List[WeatherRecord]:
        stmt = select(WeatherRecord).where(WeatherRecord.farm_id == farm_id)
        if from_date:
            stmt = stmt.where(WeatherRecord.recorded_at >= from_date)
        if to_date:
            stmt = stmt.where(WeatherRecord.recorded_at <= to_date)
        stmt = stmt.order_by(WeatherRecord.recorded_at.desc()).limit(limit)
        return list(self.db.scalars(stmt).all())


class IrrigationRepository(BaseRepository[IrrigationRecommendation]):
    def __init__(self, db: Session):
        super().__init__(db, IrrigationRecommendation)

    def list_by_farm(self, farm_id: uuid.UUID, limit: int = 20) -> List[IrrigationRecommendation]:
        stmt = (
            select(IrrigationRecommendation)
            .where(IrrigationRecommendation.farm_id == farm_id)
            .order_by(IrrigationRecommendation.created_at.desc())
            .limit(limit)
        )
        return list(self.db.scalars(stmt).all())

    def get_latest(self, farm_id: uuid.UUID) -> Optional[IrrigationRecommendation]:
        stmt = (
            select(IrrigationRecommendation)
            .where(IrrigationRecommendation.farm_id == farm_id)
            .order_by(IrrigationRecommendation.created_at.desc())
            .limit(1)
        )
        return self.db.scalar(stmt)

    def get_for_farm(self, rec_id: uuid.UUID, farm_id: uuid.UUID) -> Optional[IrrigationRecommendation]:
        stmt = select(IrrigationRecommendation).where(
            IrrigationRecommendation.id == rec_id,
            IrrigationRecommendation.farm_id == farm_id,
        )
        return self.db.scalar(stmt)


class NotificationRepository(BaseRepository[Notification]):
    def __init__(self, db: Session):
        super().__init__(db, Notification)

    def list_by_user(self, user_id: uuid.UUID, offset: int = 0, limit: int = 20) -> List[Notification]:
        stmt = (
            select(Notification)
            .where(Notification.user_id == user_id)
            .order_by(Notification.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.db.scalars(stmt).all())

    def count_by_user(self, user_id: uuid.UUID) -> int:
        stmt = select(func.count()).select_from(Notification).where(Notification.user_id == user_id)
        return self.db.scalar(stmt) or 0

    def count_unread(self, user_id: uuid.UUID) -> int:
        stmt = (
            select(func.count())
            .select_from(Notification)
            .where(Notification.user_id == user_id, Notification.is_read.is_(False))
        )
        return self.db.scalar(stmt) or 0

    def mark_all_read(self, user_id: uuid.UUID) -> None:
        stmt = select(Notification).where(
            Notification.user_id == user_id,
            Notification.is_read.is_(False),
        )
        for notif in self.db.scalars(stmt).all():
            notif.is_read = True
        self.db.flush()

    def list_alerts(self, user_id: uuid.UUID, limit: int = 10) -> List[Notification]:
        stmt = (
            select(Notification)
            .where(Notification.user_id == user_id, Notification.is_read.is_(False))
            .order_by(Notification.created_at.desc())
            .limit(limit)
        )
        return list(self.db.scalars(stmt).all())


class ReportRepository(BaseRepository[Report]):
    def __init__(self, db: Session):
        super().__init__(db, Report)

    def list_by_user(self, user_id: uuid.UUID, offset: int = 0, limit: int = 20) -> List[Report]:
        stmt = (
            select(Report)
            .where(Report.user_id == user_id)
            .order_by(Report.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.db.scalars(stmt).all())

    def list_all(self, offset: int = 0, limit: int = 20) -> List[Report]:
        stmt = select(Report).order_by(Report.created_at.desc()).offset(offset).limit(limit)
        return list(self.db.scalars(stmt).all())

    def count_all(self) -> int:
        return self.db.scalar(select(func.count()).select_from(Report)) or 0


class JobRepository(BaseRepository[Job]):
    def __init__(self, db: Session):
        super().__init__(db, Job)

    def list_by_user(self, user_id: uuid.UUID, offset: int = 0, limit: int = 20) -> List[Job]:
        stmt = (
            select(Job)
            .where(Job.user_id == user_id)
            .order_by(Job.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.db.scalars(stmt).all())

    def list_all(
        self,
        status: Optional[JobStatus] = None,
        offset: int = 0,
        limit: int = 20,
    ) -> List[Job]:
        stmt = select(Job)
        if status:
            stmt = stmt.where(Job.status == status)
        stmt = stmt.order_by(Job.created_at.desc()).offset(offset).limit(limit)
        return list(self.db.scalars(stmt).all())

    def count_by_status(self, status: JobStatus) -> int:
        stmt = select(func.count()).select_from(Job).where(Job.status == status)
        return self.db.scalar(stmt) or 0


class ChatRepository(BaseRepository[ChatHistory]):
    def __init__(self, db: Session):
        super().__init__(db, ChatHistory)

    def list_by_session(self, user_id: uuid.UUID, session_id: uuid.UUID) -> List[ChatHistory]:
        stmt = (
            select(ChatHistory)
            .where(ChatHistory.user_id == user_id, ChatHistory.session_id == session_id)
            .order_by(ChatHistory.created_at.asc())
        )
        return list(self.db.scalars(stmt).all())

    def list_sessions(self, user_id: uuid.UUID, limit: int = 50) -> List[ChatHistory]:
        stmt = (
            select(ChatHistory)
            .where(ChatHistory.user_id == user_id)
            .order_by(ChatHistory.created_at.desc())
            .limit(limit)
        )
        return list(self.db.scalars(stmt).all())

    def delete_session(self, user_id: uuid.UUID, session_id: uuid.UUID) -> None:
        stmt = select(ChatHistory).where(
            ChatHistory.user_id == user_id,
            ChatHistory.session_id == session_id,
        )
        for msg in self.db.scalars(stmt).all():
            self.db.delete(msg)
        self.db.flush()


class ActivityLogRepository(BaseRepository[ActivityLog]):
    def __init__(self, db: Session):
        super().__init__(db, ActivityLog)

    def list_all(
        self,
        action: Optional[str] = None,
        offset: int = 0,
        limit: int = 50,
    ) -> List[ActivityLog]:
        stmt = select(ActivityLog).options(joinedload(ActivityLog.user))
        if action:
            stmt = stmt.where(ActivityLog.action == action)
        stmt = stmt.order_by(ActivityLog.created_at.desc()).offset(offset).limit(limit)
        return list(self.db.scalars(stmt).unique().all())

    def create_log(
        self,
        user_id: uuid.UUID,
        action: str,
        resource_type: str,
        resource_id: str,
        details: dict | None = None,
        ip_address: str | None = None,
    ) -> ActivityLog:
        log = ActivityLog(
            user_id=user_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            details=details or {},
            ip_address=ip_address,
        )
        return self.create(log)
