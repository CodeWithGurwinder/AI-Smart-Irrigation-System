import enum


class UserRole(str, enum.Enum):
    FARMER = "farmer"
    ADMIN = "admin"
    AGRONOMIST = "agronomist"


class Language(str, enum.Enum):
    EN = "en"
    HI = "hi"
    PA = "pa"


class FarmStatus(str, enum.Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    ARCHIVED = "archived"


class GrowthStage(str, enum.Enum):
    SEEDLING = "seedling"
    VEGETATIVE = "vegetative"
    FLOWERING = "flowering"
    MATURITY = "maturity"
    HARVEST_READY = "harvest_ready"


class StressLevel(str, enum.Enum):
    NO_STRESS = "no_stress"
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    SEVERE = "severe"


class CropTypeName(str, enum.Enum):
    RICE = "rice"
    WHEAT = "wheat"
    COTTON = "cotton"
    SUGARCANE = "sugarcane"
    SOYBEAN = "soybean"
    VEGETABLES = "vegetables"
    MAIZE = "maize"


class SatelliteSource(str, enum.Enum):
    SENTINEL1 = "sentinel1"
    SENTINEL2 = "sentinel2"
    COMPOSITE = "composite"


class IndexType(str, enum.Enum):
    NDVI = "ndvi"
    EVI = "evi"
    NDWI = "ndwi"
    SAVI = "savi"
    GNDVI = "gndvi"
    RED_EDGE = "red_edge"


class PredictionType(str, enum.Enum):
    CROP_CLASS = "crop_class"
    GROWTH_STAGE = "growth_stage"
    MOISTURE_STRESS = "moisture_stress"
    YIELD = "yield"
    WATER_REQ = "water_req"


class NotificationType(str, enum.Enum):
    WEATHER = "weather"
    STRESS = "stress"
    DISEASE = "disease"
    HARVEST = "harvest"
    IRRIGATION = "irrigation"
    SYSTEM = "system"


class NotificationSeverity(str, enum.Enum):
    INFO = "info"
    WARNING = "warning"
    CRITICAL = "critical"


class ReportFormat(str, enum.Enum):
    PDF = "pdf"
    CSV = "csv"
    EXCEL = "excel"


class ReportType(str, enum.Enum):
    FARM_SUMMARY = "farm_summary"
    SATELLITE = "satellite"
    IRRIGATION = "irrigation"
    YIELD = "yield"


class JobStatus(str, enum.Enum):
    QUEUED = "queued"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class JobType(str, enum.Enum):
    SATELLITE_ANALYSIS = "satellite_analysis"
    REPORT_GENERATION = "report_generation"
    BATCH_PREDICTION = "batch_prediction"


class IrrigationPriority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class IrrigationStatus(str, enum.Enum):
    PENDING = "pending"
    APPLIED = "applied"
    DISMISSED = "dismissed"
