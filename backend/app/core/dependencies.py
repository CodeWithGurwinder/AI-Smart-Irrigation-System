import uuid
from typing import Annotated, Optional

from fastapi import Depends, Header, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenException, UnauthorizedException
from app.core.security import decode_token
from app.domain.enums import UserRole
from app.infrastructure.database import get_db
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
from app.repositories.user_repository import (
    EmailVerificationRepository,
    OtpRepository,
    PasswordResetRepository,
    RefreshTokenRepository,
    UserRepository,
)

security = HTTPBearer(auto_error=False)


def get_user_repo(db: Session = Depends(get_db)) -> UserRepository:
    return UserRepository(db)


def get_refresh_token_repo(db: Session = Depends(get_db)) -> RefreshTokenRepository:
    return RefreshTokenRepository(db)


def get_otp_repo(db: Session = Depends(get_db)) -> OtpRepository:
    return OtpRepository(db)


def get_password_reset_repo(db: Session = Depends(get_db)) -> PasswordResetRepository:
    return PasswordResetRepository(db)


def get_email_verification_repo(db: Session = Depends(get_db)) -> EmailVerificationRepository:
    return EmailVerificationRepository(db)


def get_farm_repo(db: Session = Depends(get_db)) -> FarmRepository:
    return FarmRepository(db)


def get_crop_type_repo(db: Session = Depends(get_db)) -> CropTypeRepository:
    return CropTypeRepository(db)


def get_farm_crop_repo(db: Session = Depends(get_db)) -> FarmCropRepository:
    return FarmCropRepository(db)


def get_satellite_repo(db: Session = Depends(get_db)) -> SatelliteRepository:
    return SatelliteRepository(db)


def get_prediction_repo(db: Session = Depends(get_db)) -> PredictionRepository:
    return PredictionRepository(db)


def get_weather_repo(db: Session = Depends(get_db)) -> WeatherRepository:
    return WeatherRepository(db)


def get_irrigation_repo(db: Session = Depends(get_db)) -> IrrigationRepository:
    return IrrigationRepository(db)


def get_notification_repo(db: Session = Depends(get_db)) -> NotificationRepository:
    return NotificationRepository(db)


def get_report_repo(db: Session = Depends(get_db)) -> ReportRepository:
    return ReportRepository(db)


def get_job_repo(db: Session = Depends(get_db)) -> JobRepository:
    return JobRepository(db)


def get_chat_repo(db: Session = Depends(get_db)) -> ChatRepository:
    return ChatRepository(db)


def get_activity_repo(db: Session = Depends(get_db)) -> ActivityLogRepository:
    return ActivityLogRepository(db)


async def get_current_user(
    credentials: Annotated[Optional[HTTPAuthorizationCredentials], Depends(security)],
    user_repo: Annotated[UserRepository, Depends(get_user_repo)],
) -> User:
    if not credentials:
        raise UnauthorizedException()
    try:
        payload = decode_token(credentials.credentials)
    except ValueError as exc:
        raise UnauthorizedException("Invalid or expired token") from exc
    if payload.get("type") != "access":
        raise UnauthorizedException("Invalid token type")
    user_id = payload.get("sub")
    if not user_id:
        raise UnauthorizedException()
    user = user_repo.get_by_id(uuid.UUID(user_id))
    if not user or not user.is_active:
        raise UnauthorizedException("User not found or inactive")
    return user


def require_roles(*roles: UserRole):
    async def role_checker(current_user: Annotated[User, Depends(get_current_user)]) -> User:
        if current_user.role not in roles:
            raise ForbiddenException()
        return current_user

    return role_checker


CurrentUser = Annotated[User, Depends(get_current_user)]
AdminUser = Annotated[User, Depends(require_roles(UserRole.ADMIN))]


def get_client_ip(request: Request) -> Optional[str]:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    if request.client:
        return request.client.host
    return None
