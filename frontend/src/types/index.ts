export type UserRole = 'farmer' | 'admin' | 'agronomist'

export type Language = 'en' | 'hi' | 'pa'

export type FarmStatus = 'active' | 'inactive' | 'archived'

export type GrowthStage =
  | 'seedling'
  | 'vegetative'
  | 'flowering'
  | 'maturity'
  | 'harvest_ready'

export type StressLevel = 'no_stress' | 'low' | 'moderate' | 'high' | 'severe'

export type CropType =
  | 'rice'
  | 'wheat'
  | 'cotton'
  | 'sugarcane'
  | 'soybean'
  | 'vegetables'
  | 'maize'

export type SatelliteSource = 'sentinel1' | 'sentinel2' | 'composite'

export type IndexType = 'ndvi' | 'evi' | 'ndwi' | 'savi' | 'gndvi' | 'red_edge'

export type PredictionType =
  | 'crop_class'
  | 'growth_stage'
  | 'moisture_stress'
  | 'yield'
  | 'water_req'

export type NotificationType =
  | 'weather'
  | 'stress'
  | 'disease'
  | 'harvest'
  | 'irrigation'
  | 'system'

export type NotificationSeverity = 'info' | 'warning' | 'critical'

export type ReportFormat = 'pdf' | 'csv' | 'excel'

export type ReportType = 'farm_summary' | 'satellite' | 'irrigation' | 'yield'

export type JobStatus = 'queued' | 'processing' | 'completed' | 'failed'

export type IrrigationPriority = 'low' | 'medium' | 'high' | 'critical'

export type IrrigationStatus = 'pending' | 'applied' | 'dismissed'

export interface User {
  id: string
  email: string
  phone: string | null
  full_name: string
  role: UserRole
  email_verified: boolean
  phone_verified: boolean
  preferred_language: Language
  avatar_url: string | null
  is_active: boolean
  created_at: string
  last_login_at: string | null
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface LoginResponse extends AuthTokens {
  user: User
}

export interface PaginatedMeta {
  page: number
  limit: number
  total: number
  total_pages: number
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  meta?: PaginatedMeta
  message: string
}

export interface ApiError {
  success: false
  error: {
    code: string
    message: string
    details: string[]
  }
}

export interface GeoJSONPolygon {
  type: 'Polygon'
  coordinates: number[][][]
}

export interface Farm {
  id: string
  owner_id: string
  name: string
  description: string | null
  boundary: GeoJSONPolygon | null
  centroid: { type: 'Point'; coordinates: [number, number] } | null
  area_hectares: number
  state: string
  district: string
  village: string
  soil_properties: Record<string, unknown>
  status: FarmStatus
  created_at: string
  updated_at: string
}

export interface CropTypeInfo {
  id: number
  name: CropType
  scientific_name: string
  growth_stages: string[]
  water_requirement_base: number
}

export interface FarmCrop {
  id: string
  farm_id: string
  crop_type_id: number
  crop_type?: CropTypeInfo
  planting_date: string
  expected_harvest_date: string
  current_growth_stage: GrowthStage
  area_hectares: number
  is_active: boolean
  created_at: string
}

export interface SatelliteIndex {
  id: string
  satellite_image_id: string
  index_type: IndexType
  mean_value: number
  min_value: number
  max_value: number
  std_dev: number
  s3_layer_url: string | null
  computed_at: string
}

export interface SatelliteImage {
  id: string
  farm_id: string
  source: SatelliteSource
  acquisition_date: string
  cloud_cover_percent: number
  s3_raster_url: string | null
  s3_thumbnail_url: string | null
  processing_status: JobStatus
  job_id: string | null
  indices?: SatelliteIndex[]
  created_at: string
}

export interface Prediction {
  id: string
  farm_id: string
  satellite_image_id: string | null
  prediction_type: PredictionType
  predicted_class: string
  confidence_score: number
  class_probabilities: Record<string, number>
  model_version: string
  predicted_at: string
}

export interface WeatherRecord {
  id: string
  farm_id: string
  recorded_at: string
  temperature_c: number
  humidity_percent: number
  rainfall_mm: number
  wind_speed_kmh: number
  wind_direction_deg: number
  et0_mm: number
  forecast_data: ForecastDay[]
  data_source: string
}

export interface ForecastDay {
  date: string
  temp_min: number
  temp_max: number
  humidity: number
  rainfall_mm: number
  rain_probability: number
  wind_speed_kmh: number
  condition: string
}

export interface IrrigationRecommendation {
  id: string
  farm_id: string
  prediction_id: string | null
  recommended_volume_liters: number
  recommended_duration_minutes: number
  recommended_start_time: string
  recommended_end_time: string
  priority: IrrigationPriority
  water_balance_mm: number
  reasoning: string
  status: IrrigationStatus
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  farm_id: string | null
  type: NotificationType
  title: string
  message: string
  severity: NotificationSeverity
  is_read: boolean
  metadata: Record<string, unknown>
  created_at: string
}

export interface Report {
  id: string
  user_id: string
  farm_id: string
  format: ReportFormat
  report_type: ReportType
  s3_file_url: string | null
  parameters: Record<string, unknown>
  status: JobStatus
  created_at: string
}

export interface Job {
  id: string
  user_id: string
  farm_id: string
  job_type: string
  status: JobStatus
  progress_percent: number
  error_message: string | null
  result_summary: Record<string, unknown> | null
  started_at: string | null
  completed_at: string | null
  created_at: string
}

export interface ChatMessage {
  id: string
  user_id: string
  session_id: string
  role: 'user' | 'assistant'
  message: string
  language: Language
  created_at: string
}

export interface ActivityLog {
  id: string
  user_id: string
  action: string
  resource_type: string
  resource_id: string
  details: Record<string, unknown>
  ip_address: string
  created_at: string
  user?: Pick<User, 'id' | 'full_name' | 'email'>
}

export interface DashboardSummary {
  total_farms: number
  total_area_hectares: number
  active_crops: number
  average_health_score: number
  stress_alerts: number
  pending_irrigation: number
  unread_notifications: number
  latest_ndvi: number | null
}

export interface HealthOverview {
  farm_id: string
  farm_name: string
  health_score: number
  stress_level: StressLevel
  ndvi: number
  crop_type: CropType
  growth_stage: GrowthStage
}

export interface WaterBalancePoint {
  date: string
  et0: number
  rainfall: number
  irrigation: number
  balance: number
}

export interface AdminAnalytics {
  total_users: number
  active_users: number
  total_farms: number
  total_predictions: number
  satellite_images_processed: number
  reports_generated: number
  jobs_completed: number
  jobs_failed: number
}
