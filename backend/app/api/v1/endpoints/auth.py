from fastapi import APIRouter, Depends, Request

from app.core.dependencies import (
    CurrentUser,
    get_client_ip,
    get_email_verification_repo,
    get_otp_repo,
    get_password_reset_repo,
    get_refresh_token_repo,
    get_user_repo,
)
from app.core.responses import success_response
from app.repositories.user_repository import (
    EmailVerificationRepository,
    OtpRepository,
    PasswordResetRepository,
    RefreshTokenRepository,
    UserRepository,
)
from app.schemas import (
    ForgotPasswordRequest,
    LoginRequest,
    LoginResponse,
    MessageResponse,
    OtpSendRequest,
    OtpVerifyRequest,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    UserResponse,
    VerifyEmailRequest,
)
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


def get_auth_service(
    user_repo: UserRepository = Depends(get_user_repo),
    refresh_repo: RefreshTokenRepository = Depends(get_refresh_token_repo),
    otp_repo: OtpRepository = Depends(get_otp_repo),
    password_reset_repo: PasswordResetRepository = Depends(get_password_reset_repo),
    email_verification_repo: EmailVerificationRepository = Depends(get_email_verification_repo),
) -> AuthService:
    return AuthService(user_repo, refresh_repo, otp_repo, password_reset_repo, email_verification_repo)


@router.post("/register", response_model=dict, summary="Register a new farmer account")
def register(data: RegisterRequest, service: AuthService = Depends(get_auth_service)):
    result = service.register(data.email, data.password, data.full_name, data.phone)
    return success_response(result.model_dump(), "Registration successful")


@router.post("/login", response_model=dict, summary="Farmer login")
def login(data: LoginRequest, service: AuthService = Depends(get_auth_service)):
    result = service.login(data.email, data.password)
    return success_response(result.model_dump(), "Login successful")


@router.post("/admin/login", response_model=dict, summary="Admin login")
def admin_login(data: LoginRequest, service: AuthService = Depends(get_auth_service)):
    result = service.login(data.email, data.password, admin_only=True)
    return success_response(result.model_dump(), "Admin login successful")


@router.post("/otp/send", response_model=dict, summary="Send OTP to phone")
def send_otp(data: OtpSendRequest, service: AuthService = Depends(get_auth_service)):
    result = service.send_otp(data.phone)
    return success_response(result.model_dump())


@router.post("/otp/verify", response_model=dict, summary="Verify OTP and login")
def verify_otp(data: OtpVerifyRequest, service: AuthService = Depends(get_auth_service)):
    result = service.verify_otp(data.phone, data.otp)
    return success_response(result.model_dump(), "OTP verified")


@router.post("/refresh", response_model=dict, summary="Refresh access token")
def refresh_token(data: RefreshRequest, service: AuthService = Depends(get_auth_service)):
    result = service.refresh(data.refresh_token)
    return success_response(result.model_dump())


@router.post("/logout", response_model=dict, summary="Logout and revoke tokens")
def logout(current_user: CurrentUser, service: AuthService = Depends(get_auth_service)):
    result = service.logout(current_user)
    return success_response(result.model_dump())


@router.post("/forgot-password", response_model=dict, summary="Request password reset")
def forgot_password(data: ForgotPasswordRequest, service: AuthService = Depends(get_auth_service)):
    result = service.forgot_password(data.email)
    return success_response(result.model_dump())


@router.post("/reset-password", response_model=dict, summary="Reset password with token")
def reset_password(data: ResetPasswordRequest, service: AuthService = Depends(get_auth_service)):
    result = service.reset_password(data.token, data.password)
    return success_response(result.model_dump())


@router.post("/verify-email", response_model=dict, summary="Verify email address")
def verify_email(data: VerifyEmailRequest, service: AuthService = Depends(get_auth_service)):
    result = service.verify_email(data.token)
    return success_response(result.model_dump())


@router.get("/me", response_model=dict, summary="Get current user profile")
def get_me(current_user: CurrentUser, service: AuthService = Depends(get_auth_service)):
    result = service.get_me(current_user)
    return success_response(result.model_dump())
