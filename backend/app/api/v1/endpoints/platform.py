import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, Query

from app.core.dependencies import (
    AdminUser,
    CurrentUser,
    get_activity_repo,
    get_chat_repo,
    get_farm_crop_repo,
    get_farm_repo,
    get_irrigation_repo,
    get_job_repo,
    get_notification_repo,
    get_prediction_repo,
    get_report_repo,
    get_satellite_repo,
    get_user_repo,
    get_weather_repo,
)
from app.core.pagination import PaginationParams
from app.core.responses import build_pagination_meta, success_response
from app.domain.enums import IrrigationStatus, JobStatus, PredictionType, ReportFormat, ReportType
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
from app.repositories.farm_repository import FarmCropRepository, FarmRepository
from app.repositories.user_repository import UserRepository
from app.schemas import (
    ChatMessageRequest,
    IrrigationStatusUpdate,
    ReportGenerateRequest,
    UserUpdateRequest,
)
from app.services.platform_service import (
    AdminService,
    ChatbotService,
    CropService,
    DashboardService,
    IrrigationService,
    JobService,
    NotificationService,
    PredictionService,
    ReportService,
    SatelliteService,
    WeatherService,
)

router = APIRouter(tags=["Platform"])


def get_satellite_service(
    satellite_repo: SatelliteRepository = Depends(get_satellite_repo),
    job_repo: JobRepository = Depends(get_job_repo),
    farm_repo: FarmRepository = Depends(get_farm_repo),
) -> SatelliteService:
    return SatelliteService(satellite_repo, job_repo, farm_repo)


def get_prediction_service(
    prediction_repo: PredictionRepository = Depends(get_prediction_repo),
    farm_repo: FarmRepository = Depends(get_farm_repo),
    job_repo: JobRepository = Depends(get_job_repo),
) -> PredictionService:
    return PredictionService(prediction_repo, farm_repo, job_repo)


def get_weather_service(
    weather_repo: WeatherRepository = Depends(get_weather_repo),
    farm_repo: FarmRepository = Depends(get_farm_repo),
) -> WeatherService:
    return WeatherService(weather_repo, farm_repo)


def get_irrigation_service(
    irrigation_repo: IrrigationRepository = Depends(get_irrigation_repo),
    farm_repo: FarmRepository = Depends(get_farm_repo),
    prediction_repo: PredictionRepository = Depends(get_prediction_repo),
) -> IrrigationService:
    return IrrigationService(irrigation_repo, farm_repo, prediction_repo)


def get_dashboard_service(
    farm_repo: FarmRepository = Depends(get_farm_repo),
    farm_crop_repo: FarmCropRepository = Depends(get_farm_crop_repo),
    notification_repo: NotificationRepository = Depends(get_notification_repo),
    irrigation_repo: IrrigationRepository = Depends(get_irrigation_repo),
    satellite_repo: SatelliteRepository = Depends(get_satellite_repo),
    prediction_repo: PredictionRepository = Depends(get_prediction_repo),
) -> DashboardService:
    return DashboardService(farm_repo, farm_crop_repo, notification_repo, irrigation_repo, satellite_repo, prediction_repo)


def get_notification_service(
    notification_repo: NotificationRepository = Depends(get_notification_repo),
) -> NotificationService:
    return NotificationService(notification_repo)


def get_report_service(
    report_repo: ReportRepository = Depends(get_report_repo),
    farm_repo: FarmRepository = Depends(get_farm_repo),
) -> ReportService:
    return ReportService(report_repo, farm_repo)


def get_job_service(job_repo: JobRepository = Depends(get_job_repo)) -> JobService:
    return JobService(job_repo)


def get_chatbot_service(chat_repo: ChatRepository = Depends(get_chat_repo)) -> ChatbotService:
    return ChatbotService(chat_repo)


def get_admin_service(
    user_repo: UserRepository = Depends(get_user_repo),
    farm_repo: FarmRepository = Depends(get_farm_repo),
    prediction_repo: PredictionRepository = Depends(get_prediction_repo),
    satellite_repo: SatelliteRepository = Depends(get_satellite_repo),
    report_repo: ReportRepository = Depends(get_report_repo),
    job_repo: JobRepository = Depends(get_job_repo),
    activity_repo: ActivityLogRepository = Depends(get_activity_repo),
) -> AdminService:
    return AdminService(user_repo, farm_repo, prediction_repo, satellite_repo, report_repo, job_repo, activity_repo)


# Satellite
@router.post("/farms/{farm_id}/satellite/analyze", response_model=dict, summary="Trigger satellite analysis")
def analyze_satellite(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: SatelliteService = Depends(get_satellite_service),
):
    job = service.analyze(farm_id, current_user)
    return success_response(job.model_dump(mode="json"), "Analysis started")


@router.get("/farms/{farm_id}/satellite/images", response_model=dict, summary="List satellite images")
def list_satellite_images(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    pagination: PaginationParams = Depends(),
    service: SatelliteService = Depends(get_satellite_service),
):
    images = service.list_images(farm_id, current_user, pagination.offset, pagination.limit)
    return success_response([i.model_dump(mode="json") for i in images])


@router.get("/farms/{farm_id}/satellite/images/{image_id}", response_model=dict, summary="Get satellite image")
def get_satellite_image(
    farm_id: uuid.UUID,
    image_id: uuid.UUID,
    current_user: CurrentUser,
    service: SatelliteService = Depends(get_satellite_service),
):
    image = service.get_image(farm_id, image_id, current_user)
    return success_response(image.model_dump(mode="json"))


@router.get("/farms/{farm_id}/satellite/latest", response_model=dict, summary="Get latest satellite image")
def get_latest_satellite(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: SatelliteService = Depends(get_satellite_service),
):
    image = service.get_latest(farm_id, current_user)
    return success_response(image.model_dump(mode="json"))


@router.get("/farms/{farm_id}/satellite/timeline", response_model=dict, summary="Get NDVI timeline")
def satellite_timeline(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: SatelliteService = Depends(get_satellite_service),
):
    timeline = service.get_timeline(farm_id, current_user)
    return success_response([t.model_dump(mode="json") for t in timeline])


# Predictions
@router.get("/farms/{farm_id}/predictions", response_model=dict, summary="List predictions")
def list_predictions(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    prediction_type: str | None = None,
    pagination: PaginationParams = Depends(),
    service: PredictionService = Depends(get_prediction_service),
):
    ptype = PredictionType(prediction_type) if prediction_type else None
    preds = service.list_predictions(farm_id, current_user, ptype, pagination.offset, pagination.limit)
    return success_response([p.model_dump(mode="json") for p in preds])


@router.get("/farms/{farm_id}/predictions/latest", response_model=dict, summary="Get latest predictions")
def latest_predictions(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: PredictionService = Depends(get_prediction_service),
):
    preds = service.get_latest(farm_id, current_user)
    return success_response({k: v.model_dump(mode="json") for k, v in preds.items()})


@router.post("/farms/{farm_id}/predictions/run", response_model=dict, summary="Run predictions")
def run_predictions(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: PredictionService = Depends(get_prediction_service),
):
    job = service.run_predictions(farm_id, current_user)
    return success_response(job.model_dump(mode="json"))


# Weather
@router.get("/farms/{farm_id}/weather/current", response_model=dict, summary="Current weather")
def current_weather(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: WeatherService = Depends(get_weather_service),
):
    weather = service.get_current(farm_id, current_user)
    return success_response(weather.model_dump(mode="json"))


@router.get("/farms/{farm_id}/weather/forecast", response_model=dict, summary="Weather forecast")
def weather_forecast(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: WeatherService = Depends(get_weather_service),
):
    forecast = service.get_forecast(farm_id, current_user)
    return success_response([f.model_dump(mode="json") for f in forecast])


@router.get("/farms/{farm_id}/weather/history", response_model=dict, summary="Weather history")
def weather_history(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    from_date: datetime | None = Query(None, alias="from"),
    to_date: datetime | None = Query(None, alias="to"),
    service: WeatherService = Depends(get_weather_service),
):
    history = service.get_history(farm_id, current_user, from_date, to_date)
    return success_response([h.model_dump(mode="json") for h in history])


@router.get("/farms/{farm_id}/weather/rain-prediction", response_model=dict, summary="Rain prediction")
def rain_prediction(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: WeatherService = Depends(get_weather_service),
):
    result = service.rain_prediction(farm_id, current_user)
    return success_response(result.model_dump(mode="json"))


# Irrigation
@router.get("/farms/{farm_id}/irrigation/recommendations", response_model=dict, summary="List irrigation recommendations")
def list_irrigation(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: IrrigationService = Depends(get_irrigation_service),
):
    recs = service.list_recommendations(farm_id, current_user)
    return success_response([r.model_dump(mode="json") for r in recs])


@router.get("/farms/{farm_id}/irrigation/recommendations/latest", response_model=dict, summary="Latest irrigation recommendation")
def latest_irrigation(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: IrrigationService = Depends(get_irrigation_service),
):
    rec = service.get_latest(farm_id, current_user)
    return success_response(rec.model_dump(mode="json"))


@router.post("/farms/{farm_id}/irrigation/calculate", response_model=dict, summary="Calculate irrigation need")
def calculate_irrigation(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: IrrigationService = Depends(get_irrigation_service),
):
    rec = service.calculate(farm_id, current_user)
    return success_response(rec.model_dump(mode="json"))


@router.patch("/farms/{farm_id}/irrigation/recommendations/{rec_id}", response_model=dict, summary="Update irrigation status")
def update_irrigation(
    farm_id: uuid.UUID,
    rec_id: uuid.UUID,
    data: IrrigationStatusUpdate,
    current_user: CurrentUser,
    service: IrrigationService = Depends(get_irrigation_service),
):
    rec = service.update_status(farm_id, rec_id, current_user, data.status)
    return success_response(rec.model_dump(mode="json"))


@router.get("/farms/{farm_id}/irrigation/water-balance", response_model=dict, summary="Water balance data")
def water_balance(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: IrrigationService = Depends(get_irrigation_service),
):
    balance = service.water_balance(farm_id, current_user)
    return success_response([b.model_dump(mode="json") for b in balance])


# Dashboard
@router.get("/dashboard/summary", response_model=dict, summary="Dashboard summary")
def dashboard_summary(
    current_user: CurrentUser,
    service: DashboardService = Depends(get_dashboard_service),
):
    summary = service.summary(current_user)
    return success_response(summary.model_dump(mode="json"))


@router.get("/dashboard/health-overview", response_model=dict, summary="Farm health overview")
def health_overview(
    current_user: CurrentUser,
    service: DashboardService = Depends(get_dashboard_service),
):
    overview = service.health_overview(current_user)
    return success_response([o.model_dump(mode="json") for o in overview])


@router.get("/dashboard/alerts", response_model=dict, summary="Dashboard alerts")
def dashboard_alerts(
    current_user: CurrentUser,
    service: DashboardService = Depends(get_dashboard_service),
):
    alerts = service.alerts(current_user)
    return success_response([a.model_dump(mode="json") for a in alerts])


# Notifications
@router.get("/notifications", response_model=dict, summary="List notifications")
def list_notifications(
    current_user: CurrentUser,
    pagination: PaginationParams = Depends(),
    service: NotificationService = Depends(get_notification_service),
):
    notifs, total = service.list_notifications(current_user, pagination.offset, pagination.limit)
    meta = build_pagination_meta(pagination.page, pagination.limit, total)
    return success_response([n.model_dump(mode="json") for n in notifs], meta=meta)


@router.patch("/notifications/{notif_id}/read", response_model=dict, summary="Mark notification read")
def mark_notification_read(
    notif_id: uuid.UUID,
    current_user: CurrentUser,
    service: NotificationService = Depends(get_notification_service),
):
    notif = service.mark_read(current_user, notif_id)
    return success_response(notif.model_dump(mode="json"))


@router.patch("/notifications/read-all", response_model=dict, summary="Mark all notifications read")
def mark_all_read(
    current_user: CurrentUser,
    service: NotificationService = Depends(get_notification_service),
):
    service.mark_all_read(current_user)
    return success_response(None, "All notifications marked as read")


@router.get("/notifications/unread-count", response_model=dict, summary="Unread notification count")
def unread_count(
    current_user: CurrentUser,
    service: NotificationService = Depends(get_notification_service),
):
    count = service.unread_count(current_user)
    return success_response({"count": count})


# Reports
@router.get("/reports", response_model=dict, summary="List reports")
def list_reports(
    current_user: CurrentUser,
    pagination: PaginationParams = Depends(),
    service: ReportService = Depends(get_report_service),
):
    reports = service.list_reports(current_user, pagination.offset, pagination.limit)
    return success_response([r.model_dump(mode="json") for r in reports])


@router.post("/reports/generate", response_model=dict, summary="Generate report")
def generate_report(
    data: ReportGenerateRequest,
    current_user: CurrentUser,
    service: ReportService = Depends(get_report_service),
):
    report = service.generate(current_user, data.farm_id, data.format, data.report_type, data.parameters)
    return success_response(report.model_dump(mode="json"), "Report generated")


@router.get("/reports/{report_id}", response_model=dict, summary="Get report")
def get_report(
    report_id: uuid.UUID,
    current_user: CurrentUser,
    service: ReportService = Depends(get_report_service),
):
    report = service.get_report(current_user, report_id)
    return success_response(report.model_dump(mode="json"))


# Jobs
@router.get("/jobs", response_model=dict, summary="List jobs")
def list_jobs(
    current_user: CurrentUser,
    pagination: PaginationParams = Depends(),
    service: JobService = Depends(get_job_service),
):
    jobs = service.list_jobs(current_user, pagination.offset, pagination.limit)
    return success_response([j.model_dump(mode="json") for j in jobs])


@router.get("/jobs/{job_id}", response_model=dict, summary="Get job status")
def get_job(
    job_id: uuid.UUID,
    current_user: CurrentUser,
    service: JobService = Depends(get_job_service),
):
    job = service.get_job(current_user, job_id)
    return success_response(job.model_dump(mode="json"))


@router.delete("/jobs/{job_id}", response_model=dict, summary="Cancel job")
def cancel_job(
    job_id: uuid.UUID,
    current_user: CurrentUser,
    service: JobService = Depends(get_job_service),
):
    service.cancel_job(current_user, job_id)
    return success_response(None, "Job cancelled")


# Chatbot
@router.post("/chatbot/message", response_model=dict, summary="Send chatbot message")
def chat_message(
    data: ChatMessageRequest,
    current_user: CurrentUser,
    service: ChatbotService = Depends(get_chatbot_service),
):
    response = service.send_message(current_user, data.message, data.session_id, data.language.value)
    return success_response(response.model_dump(mode="json"))


@router.get("/chatbot/history", response_model=dict, summary="Get chat history")
def chat_history(
    current_user: CurrentUser,
    session_id: uuid.UUID | None = None,
    service: ChatbotService = Depends(get_chatbot_service),
):
    history = service.get_history(current_user, session_id)
    return success_response([h.model_dump(mode="json") for h in history])


@router.delete("/chatbot/history/{session_id}", response_model=dict, summary="Clear chat session")
def clear_chat(
    session_id: uuid.UUID,
    current_user: CurrentUser,
    service: ChatbotService = Depends(get_chatbot_service),
):
    service.clear_session(current_user, session_id)
    return success_response(None, "Session cleared")


# Admin
@router.get("/admin/analytics", response_model=dict, summary="Admin analytics", tags=["Admin"])
def admin_analytics(admin: AdminUser, service: AdminService = Depends(get_admin_service)):
    analytics = service.analytics()
    return success_response(analytics.model_dump(mode="json"))


@router.get("/admin/users", response_model=dict, summary="List all users", tags=["Admin"])
def admin_list_users(
    admin: AdminUser,
    pagination: PaginationParams = Depends(),
    service: AdminService = Depends(get_admin_service),
):
    users, total = service.list_users(pagination.q, pagination.offset, pagination.limit)
    meta = build_pagination_meta(pagination.page, pagination.limit, total)
    return success_response([u.model_dump(mode="json") for u in users], meta=meta)


@router.get("/admin/users/{user_id}", response_model=dict, summary="Get user", tags=["Admin"])
def admin_get_user(
    user_id: uuid.UUID,
    admin: AdminUser,
    user_repo: UserRepository = Depends(get_user_repo),
):
    from app.core.exceptions import NotFoundException
    from app.schemas import UserResponse

    user = user_repo.get_by_id(user_id)
    if not user:
        raise NotFoundException("User", user_id)
    return success_response(UserResponse.model_validate(user).model_dump(mode="json"))


@router.patch("/admin/users/{user_id}", response_model=dict, summary="Update user", tags=["Admin"])
def admin_update_user(
    user_id: uuid.UUID,
    data: UserUpdateRequest,
    admin: AdminUser,
    service: AdminService = Depends(get_admin_service),
):
    user = service.update_user(user_id, data.model_dump(exclude_unset=True))
    return success_response(user.model_dump(mode="json"))


@router.delete("/admin/users/{user_id}", response_model=dict, summary="Deactivate user", tags=["Admin"])
def admin_delete_user(
    user_id: uuid.UUID,
    admin: AdminUser,
    service: AdminService = Depends(get_admin_service),
):
    service.delete_user(user_id)
    return success_response(None, "User deactivated")


@router.get("/admin/farms", response_model=dict, summary="List all farms", tags=["Admin"])
def admin_list_farms(
    admin: AdminUser,
    pagination: PaginationParams = Depends(),
    farm_repo: FarmRepository = Depends(get_farm_repo),
):
    from app.services.farm_service import farm_to_response

    farms = farm_repo.list_all(q=pagination.q, offset=pagination.offset, limit=pagination.limit)
    total = farm_repo.count_all(q=pagination.q)
    meta = build_pagination_meta(pagination.page, pagination.limit, total)
    return success_response([farm_to_response(f).model_dump(mode="json") for f in farms], meta=meta)


@router.get("/admin/satellite-images", response_model=dict, summary="List all satellite images", tags=["Admin"])
def admin_satellite_images(
    admin: AdminUser,
    pagination: PaginationParams = Depends(),
    satellite_repo: SatelliteRepository = Depends(get_satellite_repo),
):
    from app.schemas import SatelliteImageResponse

    images = satellite_repo.list_all(pagination.offset, pagination.limit)
    return success_response([SatelliteImageResponse.model_validate(i).model_dump(mode="json") for i in images])


@router.get("/admin/predictions", response_model=dict, summary="List all predictions", tags=["Admin"])
def admin_predictions(
    admin: AdminUser,
    pagination: PaginationParams = Depends(),
    prediction_repo: PredictionRepository = Depends(get_prediction_repo),
):
    from app.schemas import PredictionResponse

    preds = prediction_repo.list_all(pagination.offset, pagination.limit)
    return success_response([PredictionResponse.model_validate(p).model_dump(mode="json") for p in preds])


@router.get("/admin/reports", response_model=dict, summary="List all reports", tags=["Admin"])
def admin_reports(
    admin: AdminUser,
    pagination: PaginationParams = Depends(),
    report_repo: ReportRepository = Depends(get_report_repo),
):
    from app.schemas import ReportResponse

    reports = report_repo.list_all(pagination.offset, pagination.limit)
    return success_response([ReportResponse.model_validate(r).model_dump(mode="json") for r in reports])


@router.get("/admin/activity-logs", response_model=dict, summary="Activity logs", tags=["Admin"])
def admin_activity_logs(
    admin: AdminUser,
    pagination: PaginationParams = Depends(),
    action: str | None = None,
    service: AdminService = Depends(get_admin_service),
):
    logs = service.activity_logs(action, pagination.offset, pagination.limit)
    return success_response([log.model_dump(mode="json") for log in logs])


@router.get("/admin/jobs", response_model=dict, summary="List all jobs", tags=["Admin"])
def admin_jobs(
    admin: AdminUser,
    pagination: PaginationParams = Depends(),
    status: str | None = None,
    job_repo: JobRepository = Depends(get_job_repo),
):
    from app.schemas import JobResponse

    job_status = JobStatus(status) if status else None
    jobs = job_repo.list_all(status=job_status, offset=pagination.offset, limit=pagination.limit)
    return success_response([JobResponse.model_validate(j).model_dump(mode="json") for j in jobs])
