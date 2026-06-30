import type {
  ActivityLog,
  AdminAnalytics,
  ChatMessage,
  CropTypeInfo,
  DashboardSummary,
  Farm,
  FarmCrop,
  ForecastDay,
  HealthOverview,
  IrrigationRecommendation,
  Job,
  LoginResponse,
  Notification,
  PaginatedMeta,
  Prediction,
  Report,
  SatelliteImage,
  User,
  WaterBalancePoint,
  WeatherRecord,
} from '@/types'
import { apiClient } from './api-client'

export interface PaginatedResponse<T> {
  items: T[]
  meta: PaginatedMeta
}

export const authApi = {
  register: (data: {
    email: string
    password: string
    full_name: string
    phone?: string
  }) => apiClient.post<LoginResponse>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    apiClient.post<LoginResponse>('/auth/login', data),

  adminLogin: (data: { email: string; password: string }) =>
    apiClient.post<LoginResponse>('/auth/admin/login', data),

  sendOtp: (phone: string) => apiClient.post<{ message: string }>('/auth/otp/send', { phone }),

  verifyOtp: (data: { phone: string; otp: string }) =>
    apiClient.post<LoginResponse>('/auth/otp/verify', data),

  forgotPassword: (email: string) =>
    apiClient.post<{ message: string }>('/auth/forgot-password', { email }),

  resetPassword: (data: { token: string; password: string }) =>
    apiClient.post<{ message: string }>('/auth/reset-password', data),

  verifyEmail: (token: string) =>
    apiClient.post<{ message: string }>('/auth/verify-email', { token }),

  logout: () => apiClient.post<void>('/auth/logout'),

  me: () => apiClient.get<User>('/auth/me'),
}

export const userApi = {
  updateProfile: (data: Partial<Pick<User, 'full_name' | 'phone' | 'preferred_language'>>) =>
    apiClient.patch<User>('/users/me', data),
}

export const farmApi = {
  list: (params?: { page?: number; limit?: number; q?: string; status?: string }) =>
    apiClient.get<Farm[]>('/farms', params),

  get: (farmId: string) => apiClient.get<Farm>(`/farms/${farmId}`),

  create: (data: Partial<Farm>) => apiClient.post<Farm>('/farms', data),

  update: (farmId: string, data: Partial<Farm>) =>
    apiClient.patch<Farm>(`/farms/${farmId}`, data),

  delete: (farmId: string) => apiClient.delete<void>(`/farms/${farmId}`),

  setBoundary: (farmId: string, boundary: Farm['boundary']) =>
    apiClient.put<Farm>(`/farms/${farmId}/boundary`, { boundary }),

  getStatistics: (farmId: string) =>
    apiClient.get<Record<string, unknown>>(`/farms/${farmId}/statistics`),
}

export const cropApi = {
  listTypes: () => apiClient.get<CropTypeInfo[]>('/crop-types'),

  listFarmCrops: (farmId: string) => apiClient.get<FarmCrop[]>(`/farms/${farmId}/crops`),

  add: (farmId: string, data: Partial<FarmCrop>) =>
    apiClient.post<FarmCrop>(`/farms/${farmId}/crops`, data),

  update: (farmId: string, cropId: string, data: Partial<FarmCrop>) =>
    apiClient.patch<FarmCrop>(`/farms/${farmId}/crops/${cropId}`, data),

  remove: (farmId: string, cropId: string) =>
    apiClient.delete<void>(`/farms/${farmId}/crops/${cropId}`),
}

export const satelliteApi = {
  analyze: (farmId: string) =>
    apiClient.post<Job>(`/farms/${farmId}/satellite/analyze`),

  listImages: (farmId: string, params?: { page?: number; limit?: number }) =>
    apiClient.get<SatelliteImage[]>(`/farms/${farmId}/satellite/images`, params),

  getImage: (farmId: string, imageId: string) =>
    apiClient.get<SatelliteImage>(`/farms/${farmId}/satellite/images/${imageId}`),

  getTimeline: (farmId: string) =>
    apiClient.get<{ date: string; ndvi: number; stress: number }[]>(
      `/farms/${farmId}/satellite/timeline`,
    ),

  getLatest: (farmId: string) =>
    apiClient.get<SatelliteImage>(`/farms/${farmId}/satellite/latest`),
}

export const predictionApi = {
  list: (farmId: string, params?: { prediction_type?: string }) =>
    apiClient.get<Prediction[]>(`/farms/${farmId}/predictions`, params),

  getLatest: (farmId: string) =>
    apiClient.get<Record<string, Prediction>>(`/farms/${farmId}/predictions/latest`),

  run: (farmId: string) => apiClient.post<Job>(`/farms/${farmId}/predictions/run`),
}

export const weatherApi = {
  current: (farmId: string) => apiClient.get<WeatherRecord>(`/farms/${farmId}/weather/current`),

  forecast: (farmId: string) => apiClient.get<ForecastDay[]>(`/farms/${farmId}/weather/forecast`),

  history: (farmId: string, params?: { from?: string; to?: string }) =>
    apiClient.get<WeatherRecord[]>(`/farms/${farmId}/weather/history`, params),

  rainPrediction: (farmId: string) =>
    apiClient.get<{ probability: number; expected_mm: number; date: string }>(
      `/farms/${farmId}/weather/rain-prediction`,
    ),
}

export const irrigationApi = {
  listRecommendations: (farmId: string) =>
    apiClient.get<IrrigationRecommendation[]>(`/farms/${farmId}/irrigation/recommendations`),

  getLatest: (farmId: string) =>
    apiClient.get<IrrigationRecommendation>(
      `/farms/${farmId}/irrigation/recommendations/latest`,
    ),

  calculate: (farmId: string) =>
    apiClient.post<IrrigationRecommendation>(`/farms/${farmId}/irrigation/calculate`),

  updateRecommendation: (
    farmId: string,
    id: string,
    status: IrrigationRecommendation['status'],
  ) =>
    apiClient.patch<IrrigationRecommendation>(
      `/farms/${farmId}/irrigation/recommendations/${id}`,
      { status },
    ),

  waterBalance: (farmId: string) =>
    apiClient.get<WaterBalancePoint[]>(`/farms/${farmId}/irrigation/water-balance`),
}

export const dashboardApi = {
  summary: () => apiClient.get<DashboardSummary>('/dashboard/summary'),

  healthOverview: () => apiClient.get<HealthOverview[]>('/dashboard/health-overview'),

  alerts: () => apiClient.get<Notification[]>('/dashboard/alerts'),
}

export const notificationApi = {
  list: (params?: { page?: number; limit?: number }) =>
    apiClient.get<Notification[]>('/notifications', params),

  markRead: (id: string) => apiClient.patch<Notification>(`/notifications/${id}/read`),

  markAllRead: () => apiClient.patch<void>('/notifications/read-all'),

  unreadCount: () => apiClient.get<{ count: number }>('/notifications/unread-count'),
}

export const reportApi = {
  list: (params?: { page?: number; limit?: number }) =>
    apiClient.get<Report[]>('/reports', params),

  generate: (data: {
    farm_id: string
    format: Report['format']
    report_type: Report['report_type']
    parameters?: Record<string, unknown>
  }) => apiClient.post<Report>('/reports/generate', data),

  get: (reportId: string) => apiClient.get<Report>(`/reports/${reportId}`),
}

export const jobApi = {
  get: (jobId: string) => apiClient.get<Job>(`/jobs/${jobId}`),

  list: (params?: { page?: number; limit?: number }) =>
    apiClient.get<Job[]>('/jobs', params),

  cancel: (jobId: string) => apiClient.delete<void>(`/jobs/${jobId}`),
}

export const chatbotApi = {
  sendMessage: (data: { message: string; session_id?: string; language?: string }) =>
    apiClient.post<{ reply: string; session_id: string }>('/chatbot/message', data),

  history: (sessionId?: string) =>
    apiClient.get<ChatMessage[]>('/chatbot/history', { session_id: sessionId }),

  clearSession: (sessionId: string) =>
    apiClient.delete<void>(`/chatbot/history/${sessionId}`),
}

export const adminApi = {
  listUsers: (params?: { page?: number; limit?: number; q?: string }) =>
    apiClient.get<User[]>('/admin/users', params),

  getUser: (id: string) => apiClient.get<User>(`/admin/users/${id}`),

  updateUser: (id: string, data: Partial<User>) =>
    apiClient.patch<User>(`/admin/users/${id}`, data),

  deleteUser: (id: string) => apiClient.delete<void>(`/admin/users/${id}`),

  listFarms: (params?: { page?: number; limit?: number; q?: string }) =>
    apiClient.get<Farm[]>('/admin/farms', params),

  listSatelliteImages: (params?: { page?: number; limit?: number }) =>
    apiClient.get<SatelliteImage[]>('/admin/satellite-images', params),

  listPredictions: (params?: { page?: number; limit?: number }) =>
    apiClient.get<Prediction[]>('/admin/predictions', params),

  listReports: (params?: { page?: number; limit?: number }) =>
    apiClient.get<Report[]>('/admin/reports', params),

  activityLogs: (params?: { page?: number; limit?: number; action?: string }) =>
    apiClient.get<ActivityLog[]>('/admin/activity-logs', params),

  analytics: () => apiClient.get<AdminAnalytics>('/admin/analytics'),

  listJobs: (params?: { page?: number; limit?: number; status?: string }) =>
    apiClient.get<Job[]>('/admin/jobs', params),
}
