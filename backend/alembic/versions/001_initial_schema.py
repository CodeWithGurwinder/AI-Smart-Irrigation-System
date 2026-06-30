"""Initial schema

Revision ID: 001_initial
Revises:
Create Date: 2026-06-29
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from geoalchemy2 import Geometry
from sqlalchemy.dialects import postgresql

revision: str = "001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS postgis")

    user_role = sa.Enum("farmer", "admin", "agronomist", name="userrole")
    language = sa.Enum("en", "hi", "pa", name="language")
    farm_status = sa.Enum("active", "inactive", "archived", name="farmstatus")
    growth_stage = sa.Enum(
        "seedling", "vegetative", "flowering", "maturity", "harvest_ready", name="growthstage"
    )
    satellite_source = sa.Enum("sentinel1", "sentinel2", "composite", name="satellitesource")
    index_type = sa.Enum("ndvi", "evi", "ndwi", "savi", "gndvi", "red_edge", name="indextype")
    prediction_type = sa.Enum(
        "crop_class", "growth_stage", "moisture_stress", "yield", "water_req", name="predictiontype"
    )
    notification_type = sa.Enum(
        "weather", "stress", "disease", "harvest", "irrigation", "system", name="notificationtype"
    )
    notification_severity = sa.Enum("info", "warning", "critical", name="notificationseverity")
    report_format = sa.Enum("pdf", "csv", "excel", name="reportformat")
    report_type = sa.Enum("farm_summary", "satellite", "irrigation", "yield", name="reporttype")
    job_status = sa.Enum("queued", "processing", "completed", "failed", name="jobstatus")
    job_type = sa.Enum("satellite_analysis", "report_generation", "batch_prediction", name="jobtype")
    irrigation_priority = sa.Enum("low", "medium", "high", "critical", name="irrigationpriority")
    irrigation_status = sa.Enum("pending", "applied", "dismissed", name="irrigationstatus")

    for enum in [
        user_role, language, farm_status, growth_stage, satellite_source, index_type,
        prediction_type, notification_type, notification_severity, report_format,
        report_type, job_status, job_type, irrigation_priority, irrigation_status,
    ]:
        enum.create(op.get_bind(), checkfirst=True)

    op.create_table(
        "users",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("email", sa.String(255), nullable=False, unique=True),
        sa.Column("phone", sa.String(20), unique=True),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("full_name", sa.String(255), nullable=False),
        sa.Column("role", user_role, nullable=False),
        sa.Column("email_verified", sa.Boolean(), default=False),
        sa.Column("phone_verified", sa.Boolean(), default=False),
        sa.Column("firebase_uid", sa.String(128)),
        sa.Column("oauth_provider", sa.String(50)),
        sa.Column("preferred_language", language),
        sa.Column("avatar_url", sa.String(500)),
        sa.Column("is_active", sa.Boolean(), default=True),
        sa.Column("last_login_at", sa.DateTime(timezone=True)),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_users_email", "users", ["email"])

    op.create_table(
        "refresh_tokens",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE")),
        sa.Column("token_hash", sa.String(64), unique=True, nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True)),
        sa.Column("device_info", sa.String(255)),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "otp_verifications",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("phone", sa.String(20), unique=True, nullable=False),
        sa.Column("otp_hash", sa.String(64), nullable=False),
        sa.Column("attempts", sa.Integer(), default=0),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("verified", sa.Boolean(), default=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "password_reset_tokens",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE")),
        sa.Column("token_hash", sa.String(64), unique=True, nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("used", sa.Boolean(), default=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "email_verification_tokens",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE")),
        sa.Column("token_hash", sa.String(64), unique=True, nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("used", sa.Boolean(), default=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "crop_types",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("name", sa.String(50), unique=True, nullable=False),
        sa.Column("scientific_name", sa.String(100), nullable=False),
        sa.Column("growth_stages", postgresql.JSONB(), server_default="[]"),
        sa.Column("kc_coefficients", postgresql.JSONB(), server_default="{}"),
        sa.Column("water_requirement_base", sa.Float(), default=0.0),
    )

    op.create_table(
        "farms",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("owner_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE")),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("description", sa.Text()),
        sa.Column("boundary", Geometry(geometry_type="POLYGON", srid=4326)),
        sa.Column("centroid", Geometry(geometry_type="POINT", srid=4326)),
        sa.Column("area_hectares", sa.Float(), default=0.0),
        sa.Column("state", sa.String(100), nullable=False),
        sa.Column("district", sa.String(100), nullable=False),
        sa.Column("village", sa.String(100), nullable=False),
        sa.Column("soil_properties", postgresql.JSONB(), server_default="{}"),
        sa.Column("status", farm_status),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_farms_owner_id", "farms", ["owner_id"])

    op.create_table(
        "farm_crops",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("farms.id", ondelete="CASCADE")),
        sa.Column("crop_type_id", sa.Integer(), sa.ForeignKey("crop_types.id")),
        sa.Column("planting_date", sa.Date(), nullable=False),
        sa.Column("expected_harvest_date", sa.Date()),
        sa.Column("current_growth_stage", growth_stage),
        sa.Column("area_hectares", sa.Float(), default=0.0),
        sa.Column("is_active", sa.Boolean(), default=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "jobs",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE")),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("farms.id", ondelete="CASCADE")),
        sa.Column("job_type", job_type, nullable=False),
        sa.Column("status", job_status),
        sa.Column("progress_percent", sa.Integer(), default=0),
        sa.Column("error_message", sa.Text()),
        sa.Column("result_summary", postgresql.JSONB(), server_default="{}"),
        sa.Column("started_at", sa.DateTime(timezone=True)),
        sa.Column("completed_at", sa.DateTime(timezone=True)),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "satellite_images",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("farms.id", ondelete="CASCADE")),
        sa.Column("source", satellite_source, nullable=False),
        sa.Column("acquisition_date", sa.Date(), nullable=False),
        sa.Column("cloud_cover_percent", sa.Float(), default=0.0),
        sa.Column("s3_raster_url", sa.String(500)),
        sa.Column("s3_thumbnail_url", sa.String(500)),
        sa.Column("metadata", postgresql.JSONB(), server_default="{}"),
        sa.Column("processing_status", job_status),
        sa.Column("job_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("jobs.id", ondelete="SET NULL")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "satellite_indices",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("satellite_image_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("satellite_images.id", ondelete="CASCADE")),
        sa.Column("index_type", index_type, nullable=False),
        sa.Column("mean_value", sa.Float(), default=0.0),
        sa.Column("min_value", sa.Float(), default=0.0),
        sa.Column("max_value", sa.Float(), default=0.0),
        sa.Column("std_dev", sa.Float(), default=0.0),
        sa.Column("s3_layer_url", sa.String(500)),
        sa.Column("pixel_stats", postgresql.JSONB(), server_default="{}"),
        sa.Column("computed_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "predictions",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("farms.id", ondelete="CASCADE")),
        sa.Column("satellite_image_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("satellite_images.id", ondelete="SET NULL")),
        sa.Column("prediction_type", prediction_type, nullable=False),
        sa.Column("predicted_class", sa.String(100), nullable=False),
        sa.Column("confidence_score", sa.Float(), default=0.0),
        sa.Column("class_probabilities", postgresql.JSONB(), server_default="{}"),
        sa.Column("model_metadata", postgresql.JSONB(), server_default="{}"),
        sa.Column("model_version", sa.String(20), default="v1.0.0"),
        sa.Column("predicted_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "weather_records",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("farms.id", ondelete="CASCADE")),
        sa.Column("recorded_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("temperature_c", sa.Float(), default=0.0),
        sa.Column("humidity_percent", sa.Float(), default=0.0),
        sa.Column("rainfall_mm", sa.Float(), default=0.0),
        sa.Column("wind_speed_kmh", sa.Float(), default=0.0),
        sa.Column("wind_direction_deg", sa.Float(), default=0.0),
        sa.Column("et0_mm", sa.Float(), default=0.0),
        sa.Column("forecast_data", postgresql.JSONB(), server_default="[]"),
        sa.Column("data_source", sa.String(50), default="openweather"),
    )

    op.create_table(
        "irrigation_recommendations",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("farms.id", ondelete="CASCADE")),
        sa.Column("prediction_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("predictions.id", ondelete="SET NULL")),
        sa.Column("recommended_volume_liters", sa.Float(), default=0.0),
        sa.Column("recommended_duration_minutes", sa.Float(), default=0.0),
        sa.Column("recommended_start_time", sa.DateTime(timezone=True), nullable=False),
        sa.Column("recommended_end_time", sa.DateTime(timezone=True), nullable=False),
        sa.Column("priority", irrigation_priority),
        sa.Column("water_balance_mm", sa.Float(), default=0.0),
        sa.Column("reasoning", sa.Text(), default=""),
        sa.Column("status", irrigation_status),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "notifications",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE")),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("farms.id", ondelete="SET NULL")),
        sa.Column("type", notification_type, nullable=False),
        sa.Column("title", sa.String(255), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("severity", notification_severity),
        sa.Column("is_read", sa.Boolean(), default=False),
        sa.Column("metadata", postgresql.JSONB(), server_default="{}"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "reports",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE")),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("farms.id", ondelete="CASCADE")),
        sa.Column("format", report_format, nullable=False),
        sa.Column("report_type", report_type, nullable=False),
        sa.Column("s3_file_url", sa.String(500)),
        sa.Column("parameters", postgresql.JSONB(), server_default="{}"),
        sa.Column("status", job_status),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "chat_history",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE")),
        sa.Column("session_id", postgresql.UUID(as_uuid=True), index=True),
        sa.Column("role", sa.String(20), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("language", sa.String(5), default="en"),
        sa.Column("context_metadata", postgresql.JSONB(), server_default="{}"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "activity_logs",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE")),
        sa.Column("action", sa.String(100), nullable=False),
        sa.Column("resource_type", sa.String(50), nullable=False),
        sa.Column("resource_id", sa.String(50), nullable=False),
        sa.Column("details", postgresql.JSONB(), server_default="{}"),
        sa.Column("ip_address", sa.String(45)),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )


def downgrade() -> None:
    tables = [
        "activity_logs", "chat_history", "reports", "notifications",
        "irrigation_recommendations", "weather_records", "predictions",
        "satellite_indices", "satellite_images", "jobs", "farm_crops",
        "farms", "crop_types", "email_verification_tokens",
        "password_reset_tokens", "otp_verifications", "refresh_tokens", "users",
    ]
    for table in tables:
        op.drop_table(table)

    enums = [
        "irrigationstatus", "irrigationpriority", "jobtype", "jobstatus",
        "reporttype", "reportformat", "notificationseverity", "notificationtype",
        "predictiontype", "indextype", "satellitesource", "growthstage",
        "farmstatus", "language", "userrole",
    ]
    for enum_name in enums:
        sa.Enum(name=enum_name).drop(op.get_bind(), checkfirst=True)
