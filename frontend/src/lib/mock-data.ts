import type {
  ActivityLog,
  AdminAnalytics,
  CropType,
  DashboardSummary,
  Farm,
  FarmCrop,
  ForecastDay,
  HealthOverview,
  IrrigationRecommendation,
  Job,
  Notification,
  Prediction,
  Report,
  SatelliteImage,
  SatelliteIndex,
  User,
  WaterBalancePoint,
  WeatherRecord,
} from '@/types'

export const DEMO_USER: User = {
  id: 'usr-001',
  email: 'farmer@agripulse.ai',
  phone: '+919876543210',
  full_name: 'Rajesh Kumar',
  role: 'farmer',
  email_verified: true,
  phone_verified: true,
  preferred_language: 'en',
  avatar_url: null,
  is_active: true,
  created_at: '2025-01-15T08:00:00Z',
  last_login_at: new Date().toISOString(),
}

export const DEMO_ADMIN: User = {
  id: 'usr-admin',
  email: 'admin@agripulse.ai',
  phone: null,
  full_name: 'Admin User',
  role: 'admin',
  email_verified: true,
  phone_verified: false,
  preferred_language: 'en',
  avatar_url: null,
  is_active: true,
  created_at: '2024-06-01T08:00:00Z',
  last_login_at: new Date().toISOString(),
}

export const DEMO_FARMS: Farm[] = [
  {
    id: 'farm-001',
    owner_id: 'usr-001',
    name: 'Green Valley Farm',
    description: 'Primary rice cultivation field in Ludhiana district.',
    boundary: {
      type: 'Polygon',
      coordinates: [
        [
          [75.857, 30.901],
          [75.862, 30.901],
          [75.862, 30.906],
          [75.857, 30.906],
          [75.857, 30.901],
        ],
      ],
    },
    centroid: { type: 'Point', coordinates: [75.8595, 30.9035] },
    area_hectares: 12.5,
    state: 'Punjab',
    district: 'Ludhiana',
    village: 'Doraha',
    soil_properties: { ph: 7.2, organic_matter: 2.1 },
    status: 'active',
    created_at: '2025-01-20T10:00:00Z',
    updated_at: '2025-06-01T14:30:00Z',
  },
  {
    id: 'farm-002',
    owner_id: 'usr-001',
    name: 'Sunrise Wheat Fields',
    description: 'Wheat and mustard rotation field.',
    boundary: {
      type: 'Polygon',
      coordinates: [
        [
          [76.779, 30.733],
          [76.784, 30.733],
          [76.784, 30.738],
          [76.779, 30.738],
          [76.779, 30.733],
        ],
      ],
    },
    centroid: { type: 'Point', coordinates: [76.7815, 30.7355] },
    area_hectares: 8.3,
    state: 'Punjab',
    district: 'Patiala',
    village: 'Rajpura',
    soil_properties: { ph: 6.8, organic_matter: 1.8 },
    status: 'active',
    created_at: '2025-02-10T09:00:00Z',
    updated_at: '2025-06-10T11:00:00Z',
  },
  {
    id: 'farm-003',
    owner_id: 'usr-001',
    name: 'Cotton Ridge Estate',
    description: 'Cotton cultivation with drip irrigation.',
    boundary: {
      type: 'Polygon',
      coordinates: [
        [
          [74.872, 30.375],
          [74.877, 30.375],
          [74.877, 30.380],
          [74.872, 30.380],
          [74.872, 30.375],
        ],
      ],
    },
    centroid: { type: 'Point', coordinates: [74.8745, 30.3775] },
    area_hectares: 15.7,
    state: 'Punjab',
    district: 'Bathinda',
    village: 'Rampura',
    soil_properties: { ph: 7.5, organic_matter: 1.5 },
    status: 'active',
    created_at: '2025-03-05T08:00:00Z',
    updated_at: '2025-06-15T16:00:00Z',
  },
]

export const DEMO_CROP_TYPES = [
  { id: 1, name: 'rice' as CropType, scientific_name: 'Oryza sativa', growth_stages: ['seedling', 'vegetative', 'flowering', 'maturity', 'harvest_ready'], water_requirement_base: 1200 },
  { id: 2, name: 'wheat' as CropType, scientific_name: 'Triticum aestivum', growth_stages: ['seedling', 'vegetative', 'flowering', 'maturity', 'harvest_ready'], water_requirement_base: 450 },
  { id: 3, name: 'cotton' as CropType, scientific_name: 'Gossypium hirsutum', growth_stages: ['seedling', 'vegetative', 'flowering', 'maturity', 'harvest_ready'], water_requirement_base: 700 },
  { id: 4, name: 'maize' as CropType, scientific_name: 'Zea mays', growth_stages: ['seedling', 'vegetative', 'flowering', 'maturity', 'harvest_ready'], water_requirement_base: 500 },
  { id: 5, name: 'sugarcane' as CropType, scientific_name: 'Saccharum officinarum', growth_stages: ['seedling', 'vegetative', 'flowering', 'maturity', 'harvest_ready'], water_requirement_base: 1500 },
  { id: 6, name: 'soybean' as CropType, scientific_name: 'Glycine max', growth_stages: ['seedling', 'vegetative', 'flowering', 'maturity', 'harvest_ready'], water_requirement_base: 450 },
  { id: 7, name: 'vegetables' as CropType, scientific_name: 'Mixed', growth_stages: ['seedling', 'vegetative', 'flowering', 'maturity', 'harvest_ready'], water_requirement_base: 350 },
]

export const DEMO_FARM_CROPS: FarmCrop[] = [
  {
    id: 'crop-001',
    farm_id: 'farm-001',
    crop_type_id: 1,
    planting_date: '2025-06-01',
    expected_harvest_date: '2025-11-15',
    current_growth_stage: 'vegetative',
    area_hectares: 12.5,
    is_active: true,
    created_at: '2025-06-01T08:00:00Z',
  },
  {
    id: 'crop-002',
    farm_id: 'farm-002',
    crop_type_id: 2,
    planting_date: '2024-11-15',
    expected_harvest_date: '2025-04-20',
    current_growth_stage: 'maturity',
    area_hectares: 8.3,
    is_active: true,
    created_at: '2024-11-15T08:00:00Z',
  },
  {
    id: 'crop-003',
    farm_id: 'farm-003',
    crop_type_id: 3,
    planting_date: '2025-05-01',
    expected_harvest_date: '2025-12-01',
    current_growth_stage: 'flowering',
    area_hectares: 15.7,
    is_active: true,
    created_at: '2025-05-01T08:00:00Z',
  },
]

const demoIndices: SatelliteIndex[] = [
  { id: 'idx-1', satellite_image_id: 'sat-001', index_type: 'ndvi', mean_value: 0.72, min_value: 0.45, max_value: 0.89, std_dev: 0.08, s3_layer_url: null, computed_at: '2025-06-20T10:00:00Z' },
  { id: 'idx-2', satellite_image_id: 'sat-001', index_type: 'evi', mean_value: 0.58, min_value: 0.32, max_value: 0.75, std_dev: 0.06, s3_layer_url: null, computed_at: '2025-06-20T10:00:00Z' },
  { id: 'idx-3', satellite_image_id: 'sat-001', index_type: 'ndwi', mean_value: 0.35, min_value: 0.12, max_value: 0.52, std_dev: 0.05, s3_layer_url: null, computed_at: '2025-06-20T10:00:00Z' },
  { id: 'idx-4', satellite_image_id: 'sat-001', index_type: 'savi', mean_value: 0.55, min_value: 0.30, max_value: 0.70, std_dev: 0.07, s3_layer_url: null, computed_at: '2025-06-20T10:00:00Z' },
]

export const DEMO_SATELLITE_IMAGES: SatelliteImage[] = [
  {
    id: 'sat-001',
    farm_id: 'farm-001',
    source: 'sentinel2',
    acquisition_date: '2025-06-20',
    cloud_cover_percent: 5.2,
    s3_raster_url: null,
    s3_thumbnail_url: null,
    processing_status: 'completed',
    job_id: 'job-001',
    indices: demoIndices,
    created_at: '2025-06-20T10:30:00Z',
  },
  {
    id: 'sat-002',
    farm_id: 'farm-001',
    source: 'sentinel2',
    acquisition_date: '2025-06-10',
    cloud_cover_percent: 12.8,
    s3_raster_url: null,
    s3_thumbnail_url: null,
    processing_status: 'completed',
    job_id: 'job-002',
    indices: demoIndices.map((i) => ({ ...i, id: i.id + '-b', mean_value: i.mean_value - 0.05 })),
    created_at: '2025-06-10T10:30:00Z',
  },
]

export const DEMO_PREDICTIONS: Prediction[] = [
  {
    id: 'pred-001',
    farm_id: 'farm-001',
    satellite_image_id: 'sat-001',
    prediction_type: 'crop_class',
    predicted_class: 'rice',
    confidence_score: 0.94,
    class_probabilities: { rice: 0.94, wheat: 0.03, maize: 0.03 },
    model_version: 'v1.2.0',
    predicted_at: '2025-06-20T11:00:00Z',
  },
  {
    id: 'pred-002',
    farm_id: 'farm-001',
    satellite_image_id: 'sat-001',
    prediction_type: 'growth_stage',
    predicted_class: 'vegetative',
    confidence_score: 0.88,
    class_probabilities: { vegetative: 0.88, flowering: 0.08, seedling: 0.04 },
    model_version: 'v1.1.0',
    predicted_at: '2025-06-20T11:00:00Z',
  },
  {
    id: 'pred-003',
    farm_id: 'farm-001',
    satellite_image_id: 'sat-001',
    prediction_type: 'moisture_stress',
    predicted_class: 'low',
    confidence_score: 0.82,
    class_probabilities: { no_stress: 0.10, low: 0.82, moderate: 0.06, high: 0.02 },
    model_version: 'v1.3.0',
    predicted_at: '2025-06-20T11:00:00Z',
  },
  {
    id: 'pred-004',
    farm_id: 'farm-001',
    satellite_image_id: 'sat-001',
    prediction_type: 'yield',
    predicted_class: '4.2 tons/ha',
    confidence_score: 0.76,
    class_probabilities: {},
    model_version: 'v1.0.0',
    predicted_at: '2025-06-20T11:00:00Z',
  },
]

export const DEMO_WEATHER: WeatherRecord = {
  id: 'wx-001',
  farm_id: 'farm-001',
  recorded_at: new Date().toISOString(),
  temperature_c: 32.5,
  humidity_percent: 68,
  rainfall_mm: 0,
  wind_speed_kmh: 12,
  wind_direction_deg: 225,
  et0_mm: 5.8,
  forecast_data: [],
  data_source: 'OpenWeather',
}

export const DEMO_FORECAST: ForecastDay[] = Array.from({ length: 7 }, (_, i) => {
  const date = new Date()
  date.setDate(date.getDate() + i)
  return {
    date: date.toISOString().split('T')[0],
    temp_min: 24 + Math.random() * 4,
    temp_max: 32 + Math.random() * 6,
    humidity: 55 + Math.random() * 25,
    rainfall_mm: i % 3 === 0 ? Math.random() * 15 : 0,
    rain_probability: i % 3 === 0 ? 40 + Math.random() * 40 : 10 + Math.random() * 20,
    wind_speed_kmh: 8 + Math.random() * 12,
    condition: ['Clear', 'Partly Cloudy', 'Cloudy', 'Light Rain', 'Sunny'][i % 5],
  }
})

export const DEMO_IRRIGATION: IrrigationRecommendation[] = [
  {
    id: 'irr-001',
    farm_id: 'farm-001',
    prediction_id: 'pred-003',
    recommended_volume_liters: 25000,
    recommended_duration_minutes: 45,
    recommended_start_time: new Date(Date.now() + 86400000).toISOString(),
    recommended_end_time: new Date(Date.now() + 86400000 + 2700000).toISOString(),
    priority: 'medium',
    water_balance_mm: -12.5,
    reasoning: 'Low moisture stress detected. ET0 is 5.8mm/day with no rainfall forecast for 48 hours. Vegetative stage rice requires supplemental irrigation.',
    status: 'pending',
    created_at: new Date().toISOString(),
  },
]

export const DEMO_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-001',
    user_id: 'usr-001',
    farm_id: 'farm-001',
    type: 'irrigation',
    title: 'Irrigation Recommended',
    message: 'Green Valley Farm needs 25,000L irrigation tomorrow morning.',
    severity: 'warning',
    is_read: false,
    metadata: {},
    created_at: new Date().toISOString(),
  },
  {
    id: 'notif-002',
    user_id: 'usr-001',
    farm_id: 'farm-003',
    type: 'stress',
    title: 'Moderate Stress Detected',
    message: 'Cotton Ridge Estate showing moderate moisture stress in sector B.',
    severity: 'warning',
    is_read: false,
    metadata: {},
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'notif-003',
    user_id: 'usr-001',
    farm_id: 'farm-002',
    type: 'harvest',
    title: 'Harvest Window Approaching',
    message: 'Sunrise Wheat Fields approaching maturity. Plan harvest within 2 weeks.',
    severity: 'info',
    is_read: true,
    metadata: {},
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'notif-004',
    user_id: 'usr-001',
    farm_id: null,
    type: 'weather',
    title: 'Heavy Rain Alert',
    message: 'Heavy rainfall expected in Ludhiana district on Thursday. Delay irrigation.',
    severity: 'critical',
    is_read: false,
    metadata: {},
    created_at: new Date(Date.now() - 7200000).toISOString(),
  },
]

export const DEMO_DASHBOARD: DashboardSummary = {
  total_farms: 3,
  total_area_hectares: 36.5,
  active_crops: 3,
  average_health_score: 78,
  stress_alerts: 1,
  pending_irrigation: 1,
  unread_notifications: 3,
  latest_ndvi: 0.72,
}

export const DEMO_HEALTH: HealthOverview[] = [
  { farm_id: 'farm-001', farm_name: 'Green Valley Farm', health_score: 85, stress_level: 'low', ndvi: 0.72, crop_type: 'rice', growth_stage: 'vegetative' },
  { farm_id: 'farm-002', farm_name: 'Sunrise Wheat Fields', health_score: 72, stress_level: 'no_stress', ndvi: 0.65, crop_type: 'wheat', growth_stage: 'maturity' },
  { farm_id: 'farm-003', farm_name: 'Cotton Ridge Estate', health_score: 58, stress_level: 'moderate', ndvi: 0.48, crop_type: 'cotton', growth_stage: 'flowering' },
]

export const DEMO_WATER_BALANCE: WaterBalancePoint[] = Array.from({ length: 14 }, (_, i) => {
  const date = new Date()
  date.setDate(date.getDate() - 13 + i)
  const rainfall = Math.random() > 0.7 ? Math.random() * 20 : 0
  const et0 = 4 + Math.random() * 3
  const irrigation = Math.random() > 0.6 ? Math.random() * 15 : 0
  return {
    date: date.toISOString().split('T')[0],
    et0,
    rainfall,
    irrigation,
    balance: rainfall + irrigation - et0,
  }
})

export const DEMO_REPORTS: Report[] = [
  {
    id: 'rpt-001',
    user_id: 'usr-001',
    farm_id: 'farm-001',
    format: 'pdf',
    report_type: 'farm_summary',
    s3_file_url: '#',
    parameters: {},
    status: 'completed',
    created_at: '2025-06-15T10:00:00Z',
  },
  {
    id: 'rpt-002',
    user_id: 'usr-001',
    farm_id: 'farm-001',
    format: 'csv',
    report_type: 'satellite',
    s3_file_url: '#',
    parameters: {},
    status: 'completed',
    created_at: '2025-06-10T14:00:00Z',
  },
]

export const DEMO_JOBS: Job[] = [
  {
    id: 'job-001',
    user_id: 'usr-001',
    farm_id: 'farm-001',
    job_type: 'satellite_analysis',
    status: 'completed',
    progress_percent: 100,
    error_message: null,
    result_summary: { indices_computed: 6 },
    started_at: '2025-06-20T10:00:00Z',
    completed_at: '2025-06-20T10:25:00Z',
    created_at: '2025-06-20T10:00:00Z',
  },
]

export const DEMO_ADMIN_ANALYTICS: AdminAnalytics = {
  total_users: 156,
  active_users: 89,
  total_farms: 342,
  total_predictions: 1284,
  satellite_images_processed: 876,
  reports_generated: 234,
  jobs_completed: 812,
  jobs_failed: 12,
}

export const DEMO_ACTIVITY_LOGS: ActivityLog[] = [
  { id: 'log-001', user_id: 'usr-001', action: 'farm.create', resource_type: 'farm', resource_id: 'farm-003', details: { name: 'Cotton Ridge Estate' }, ip_address: '192.168.1.1', created_at: '2025-06-15T16:00:00Z', user: { id: 'usr-001', full_name: 'Rajesh Kumar', email: 'farmer@agripulse.ai' } },
  { id: 'log-002', user_id: 'usr-001', action: 'satellite.analyze', resource_type: 'farm', resource_id: 'farm-001', details: {}, ip_address: '192.168.1.1', created_at: '2025-06-20T10:00:00Z', user: { id: 'usr-001', full_name: 'Rajesh Kumar', email: 'farmer@agripulse.ai' } },
  { id: 'log-003', user_id: 'usr-admin', action: 'user.deactivate', resource_type: 'user', resource_id: 'usr-050', details: {}, ip_address: '10.0.0.1', created_at: '2025-06-18T09:00:00Z', user: { id: 'usr-admin', full_name: 'Admin User', email: 'admin@agripulse.ai' } },
]

export const NDVI_TIMELINE = Array.from({ length: 12 }, (_, i) => {
  const date = new Date()
  date.setMonth(date.getMonth() - 11 + i)
  return {
    date: date.toISOString().split('T')[0],
    ndvi: 0.4 + Math.random() * 0.4 + (i > 6 ? 0.1 : 0),
    stress: Math.max(0, 0.5 - (0.4 + Math.random() * 0.3)),
  }
})

export const DEMO_USERS: User[] = [
  DEMO_USER,
  DEMO_ADMIN,
  {
    id: 'usr-002',
    email: 'amit@example.com',
    phone: '+919123456789',
    full_name: 'Amit Singh',
    role: 'farmer',
    email_verified: true,
    phone_verified: true,
    preferred_language: 'hi',
    avatar_url: null,
    is_active: true,
    created_at: '2025-02-01T08:00:00Z',
    last_login_at: '2025-06-28T10:00:00Z',
  },
  {
    id: 'usr-003',
    email: 'priya@example.com',
    phone: '+919988776655',
    full_name: 'Priya Sharma',
    role: 'farmer',
    email_verified: false,
    phone_verified: true,
    preferred_language: 'pa',
    avatar_url: null,
    is_active: false,
    created_at: '2025-03-15T08:00:00Z',
    last_login_at: null,
  },
]
