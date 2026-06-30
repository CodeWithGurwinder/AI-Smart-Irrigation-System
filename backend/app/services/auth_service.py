from datetime import datetime, timedelta, timezone
from typing import Optional
import uuid

from app.core.exceptions import ConflictException, ForbiddenException, NotFoundException, UnauthorizedException, ValidationException
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_otp,
    generate_reset_token,
    hash_otp,
    hash_password,
    hash_token,
    verify_password,
)
from app.domain.enums import UserRole
from app.models.user import EmailVerificationToken, OtpVerification, PasswordResetToken, RefreshToken, User
from app.repositories.user_repository import (
    EmailVerificationRepository,
    OtpRepository,
    PasswordResetRepository,
    RefreshTokenRepository,
    UserRepository,
)
from app.schemas import LoginResponse, MessageResponse, UserResponse


class AuthService:
    def __init__(
        self,
        user_repo: UserRepository,
        refresh_repo: RefreshTokenRepository,
        otp_repo: OtpRepository,
        password_reset_repo: PasswordResetRepository,
        email_verification_repo: EmailVerificationRepository,
    ):
        self.user_repo = user_repo
        self.refresh_repo = refresh_repo
        self.otp_repo = otp_repo
        self.password_reset_repo = password_reset_repo
        self.email_verification_repo = email_verification_repo

    def _build_login_response(self, user: User) -> LoginResponse:
        access = create_access_token(str(user.id), {"role": user.role.value})
        refresh = create_refresh_token(str(user.id))
        refresh_record = RefreshToken(
            user_id=user.id,
            token_hash=hash_token(refresh),
            expires_at=datetime.now(timezone.utc) + timedelta(days=7),
        )
        self.refresh_repo.create(refresh_record)
        user.last_login_at = datetime.now(timezone.utc)
        self.user_repo.update(user)
        self.user_repo.commit()
        return LoginResponse(
            access_token=access,
            refresh_token=refresh,
            user=UserResponse.model_validate(user),
        )

    def register(self, email: str, password: str, full_name: str, phone: Optional[str] = None) -> LoginResponse:
        if self.user_repo.get_by_email(email):
            raise ConflictException("Email already registered")
        if phone and self.user_repo.get_by_phone(phone):
            raise ConflictException("Phone number already registered")

        user = User(
            email=email,
            password_hash=hash_password(password),
            full_name=full_name,
            phone=phone,
            role=UserRole.FARMER,
        )
        self.user_repo.create(user)

        token = generate_reset_token()
        email_token = EmailVerificationToken(
            user_id=user.id,
            token_hash=hash_token(token),
            expires_at=datetime.now(timezone.utc) + timedelta(hours=24),
        )
        self.email_verification_repo.create(email_token)
        self.user_repo.commit()
        return self._build_login_response(user)

    def login(self, email: str, password: str, admin_only: bool = False) -> LoginResponse:
        user = self.user_repo.get_by_email(email)
        if not user or not verify_password(password, user.password_hash):
            raise UnauthorizedException("Invalid email or password")
        if not user.is_active:
            raise UnauthorizedException("Account is deactivated")
        if admin_only and user.role != UserRole.ADMIN:
            raise ForbiddenException("Admin access required")
        return self._build_login_response(user)

    def refresh(self, refresh_token: str) -> LoginResponse:
        try:
            payload = decode_token(refresh_token)
        except ValueError as exc:
            raise UnauthorizedException("Invalid refresh token") from exc
        if payload.get("type") != "refresh":
            raise UnauthorizedException("Invalid token type")

        stored = self.refresh_repo.get_by_hash(hash_token(refresh_token))
        if not stored:
            raise UnauthorizedException("Refresh token revoked or not found")

        user = self.user_repo.get_by_id(uuid.UUID(payload["sub"]))
        if not user or not user.is_active:
            raise UnauthorizedException("User not found")

        stored.revoked_at = datetime.now(timezone.utc)
        self.refresh_repo.update(stored)
        return self._build_login_response(user)

    def logout(self, user: User, refresh_token: Optional[str] = None) -> MessageResponse:
        if refresh_token:
            stored = self.refresh_repo.get_by_hash(hash_token(refresh_token))
            if stored and stored.user_id == user.id:
                stored.revoked_at = datetime.now(timezone.utc)
                self.refresh_repo.update(stored)
        else:
            self.refresh_repo.revoke_all_for_user(user.id)
        self.user_repo.commit()
        return MessageResponse(message="Logged out successfully")

    def send_otp(self, phone: str) -> MessageResponse:
        otp = generate_otp()
        existing = self.otp_repo.get_by_phone(phone)
        if existing:
            existing.otp_hash = hash_otp(otp)
            existing.attempts = 0
            existing.expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)
            existing.verified = False
            self.otp_repo.update(existing)
        else:
            record = OtpVerification(
                phone=phone,
                otp_hash=hash_otp(otp),
                expires_at=datetime.now(timezone.utc) + timedelta(minutes=10),
            )
            self.otp_repo.create(record)
        self.otp_repo.commit()
        return MessageResponse(message="OTP sent successfully")

    def verify_otp(self, phone: str, otp: str) -> LoginResponse:
        record = self.otp_repo.get_by_phone(phone)
        if not record:
            raise ValidationException("OTP not found. Request a new one.")
        if record.expires_at < datetime.now(timezone.utc):
            raise ValidationException("OTP expired")
        if record.attempts >= 5:
            raise ValidationException("Too many attempts. Request a new OTP.")
        if hash_otp(otp) != record.otp_hash:
            record.attempts += 1
            self.otp_repo.update(record)
            self.otp_repo.commit()
            raise ValidationException("Invalid OTP")

        user = self.user_repo.get_by_phone(phone)
        if not user:
            user = User(
                email=f"{phone.replace('+', '')}@otp.agripulse.local",
                phone=phone,
                password_hash=hash_password(uuid.uuid4().hex),
                full_name=f"Farmer {phone[-4:]}",
                role=UserRole.FARMER,
                phone_verified=True,
            )
            self.user_repo.create(user)
        else:
            user.phone_verified = True

        record.verified = True
        self.otp_repo.update(record)
        self.user_repo.commit()
        return self._build_login_response(user)

    def forgot_password(self, email: str) -> MessageResponse:
        user = self.user_repo.get_by_email(email)
        if user:
            token = generate_reset_token()
            reset = PasswordResetToken(
                user_id=user.id,
                token_hash=hash_token(token),
                expires_at=datetime.now(timezone.utc) + timedelta(hours=1),
            )
            self.password_reset_repo.create(reset)
            self.password_reset_repo.commit()
        return MessageResponse(message="If the email exists, a reset link has been sent")

    def reset_password(self, token: str, new_password: str) -> MessageResponse:
        record = self.password_reset_repo.get_by_hash(hash_token(token))
        if not record or record.expires_at < datetime.now(timezone.utc):
            raise ValidationException("Invalid or expired reset token")
        user = self.user_repo.get_by_id(record.user_id)
        if not user:
            raise NotFoundException("User")
        user.password_hash = hash_password(new_password)
        record.used = True
        self.user_repo.update(user)
        self.password_reset_repo.update(record)
        self.refresh_repo.revoke_all_for_user(user.id)
        self.user_repo.commit()
        return MessageResponse(message="Password reset successfully")

    def verify_email(self, token: str) -> MessageResponse:
        record = self.email_verification_repo.get_by_hash(hash_token(token))
        if not record or record.expires_at < datetime.now(timezone.utc):
            raise ValidationException("Invalid or expired verification token")
        user = self.user_repo.get_by_id(record.user_id)
        if not user:
            raise NotFoundException("User")
        user.email_verified = True
        record.used = True
        self.user_repo.update(user)
        self.email_verification_repo.update(record)
        self.user_repo.commit()
        return MessageResponse(message="Email verified successfully")

    def get_me(self, user: User) -> UserResponse:
        return UserResponse.model_validate(user)
