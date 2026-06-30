import uuid
from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.domain.enums import UserRole
from app.models.user import (
    EmailVerificationToken,
    OtpVerification,
    PasswordResetToken,
    RefreshToken,
    User,
)
from app.repositories.base import BaseRepository


class UserRepository(BaseRepository[User]):
    def __init__(self, db: Session):
        super().__init__(db, User)

    def get_by_email(self, email: str) -> Optional[User]:
        stmt = select(User).where(User.email == email)
        return self.db.scalar(stmt)

    def get_by_phone(self, phone: str) -> Optional[User]:
        stmt = select(User).where(User.phone == phone)
        return self.db.scalar(stmt)

    def search(
        self,
        q: Optional[str] = None,
        role: Optional[UserRole] = None,
        offset: int = 0,
        limit: int = 20,
    ) -> List[User]:
        stmt = select(User)
        if q:
            pattern = f"%{q}%"
            stmt = stmt.where(or_(User.full_name.ilike(pattern), User.email.ilike(pattern)))
        if role:
            stmt = stmt.where(User.role == role)
        stmt = stmt.order_by(User.created_at.desc()).offset(offset).limit(limit)
        return list(self.db.scalars(stmt).all())

    def count_search(self, q: Optional[str] = None, role: Optional[UserRole] = None) -> int:
        stmt = select(func.count()).select_from(User)
        if q:
            pattern = f"%{q}%"
            stmt = stmt.where(or_(User.full_name.ilike(pattern), User.email.ilike(pattern)))
        if role:
            stmt = stmt.where(User.role == role)
        return self.db.scalar(stmt) or 0


class RefreshTokenRepository(BaseRepository[RefreshToken]):
    def __init__(self, db: Session):
        super().__init__(db, RefreshToken)

    def get_by_hash(self, token_hash: str) -> Optional[RefreshToken]:
        stmt = select(RefreshToken).where(
            RefreshToken.token_hash == token_hash,
            RefreshToken.revoked_at.is_(None),
        )
        return self.db.scalar(stmt)

    def revoke_all_for_user(self, user_id: uuid.UUID) -> None:
        stmt = select(RefreshToken).where(
            RefreshToken.user_id == user_id,
            RefreshToken.revoked_at.is_(None),
        )
        tokens = self.db.scalars(stmt).all()
        now = datetime.now(timezone.utc)
        for token in tokens:
            token.revoked_at = now
        self.db.flush()


class OtpRepository(BaseRepository[OtpVerification]):
    def __init__(self, db: Session):
        super().__init__(db, OtpVerification)

    def get_by_phone(self, phone: str) -> Optional[OtpVerification]:
        stmt = select(OtpVerification).where(OtpVerification.phone == phone)
        return self.db.scalar(stmt)


class PasswordResetRepository(BaseRepository[PasswordResetToken]):
    def __init__(self, db: Session):
        super().__init__(db, PasswordResetToken)

    def get_by_hash(self, token_hash: str) -> Optional[PasswordResetToken]:
        stmt = select(PasswordResetToken).where(
            PasswordResetToken.token_hash == token_hash,
            PasswordResetToken.used.is_(False),
        )
        return self.db.scalar(stmt)


class EmailVerificationRepository(BaseRepository[EmailVerificationToken]):
    def __init__(self, db: Session):
        super().__init__(db, EmailVerificationToken)

    def get_by_hash(self, token_hash: str) -> Optional[EmailVerificationToken]:
        stmt = select(EmailVerificationToken).where(
            EmailVerificationToken.token_hash == token_hash,
            EmailVerificationToken.used.is_(False),
        )
        return self.db.scalar(stmt)
