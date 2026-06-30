import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  satelliteApi,
  predictionApi,
  weatherApi,
  irrigationApi,
  reportApi,
  chatbotApi,
  adminApi,
} from '@/lib/api'
import {
  DEMO_SATELLITE_IMAGES,
  DEMO_PREDICTIONS,
  DEMO_WEATHER,
  DEMO_FORECAST,
  DEMO_IRRIGATION,
  DEMO_WATER_BALANCE,
  DEMO_REPORTS,
  DEMO_ADMIN_ANALYTICS,
  DEMO_ACTIVITY_LOGS,
  DEMO_USERS,
  DEMO_JOBS,
  NDVI_TIMELINE,
} from '@/lib/mock-data'

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export function useSatelliteImages(farmId?: string) {
  return useQuery({
    queryKey: ['satellite', farmId],
    queryFn: async () => {
      if (!farmId) return []
      if (USE_MOCK) return DEMO_SATELLITE_IMAGES.filter((s) => s.farm_id === farmId)
      return satelliteApi.listImages(farmId)
    },
    enabled: Boolean(farmId),
  })
}

export function useSatelliteTimeline(farmId?: string) {
  return useQuery({
    queryKey: ['satellite', 'timeline', farmId],
    queryFn: async () => {
      if (USE_MOCK) return NDVI_TIMELINE
      if (!farmId) return []
      return satelliteApi.getTimeline(farmId)
    },
    enabled: Boolean(farmId) || USE_MOCK,
  })
}

export function usePredictions(farmId?: string) {
  return useQuery({
    queryKey: ['predictions', farmId],
    queryFn: async () => {
      if (!farmId) return []
      if (USE_MOCK) return DEMO_PREDICTIONS.filter((p) => p.farm_id === farmId)
      return predictionApi.list(farmId)
    },
    enabled: Boolean(farmId),
  })
}

export function useWeather(farmId?: string) {
  return useQuery({
    queryKey: ['weather', 'current', farmId],
    queryFn: async () => {
      if (!farmId) throw new Error('Farm ID required')
      if (USE_MOCK) return DEMO_WEATHER
      return weatherApi.current(farmId)
    },
    enabled: Boolean(farmId),
  })
}

export function useForecast(farmId?: string) {
  return useQuery({
    queryKey: ['weather', 'forecast', farmId],
    queryFn: async () => {
      if (!farmId) throw new Error('Farm ID required')
      if (USE_MOCK) return DEMO_FORECAST
      return weatherApi.forecast(farmId)
    },
    enabled: Boolean(farmId),
  })
}

export function useIrrigation(farmId?: string) {
  return useQuery({
    queryKey: ['irrigation', farmId],
    queryFn: async () => {
      if (!farmId) return []
      if (USE_MOCK) return DEMO_IRRIGATION.filter((i) => i.farm_id === farmId)
      return irrigationApi.listRecommendations(farmId)
    },
    enabled: Boolean(farmId),
  })
}

export function useWaterBalance(farmId?: string) {
  return useQuery({
    queryKey: ['water-balance', farmId],
    queryFn: async () => {
      if (USE_MOCK) return DEMO_WATER_BALANCE
      if (!farmId) return []
      return irrigationApi.waterBalance(farmId)
    },
    enabled: Boolean(farmId) || USE_MOCK,
  })
}

export function useReports() {
  return useQuery({
    queryKey: ['reports'],
    queryFn: async () => {
      if (USE_MOCK) return DEMO_REPORTS
      return reportApi.list()
    },
  })
}

export function useAdminAnalytics() {
  return useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn: async () => {
      if (USE_MOCK) return DEMO_ADMIN_ANALYTICS
      return adminApi.analytics()
    },
  })
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ['admin', 'users'],
    queryFn: async () => {
      if (USE_MOCK) return DEMO_USERS
      return adminApi.listUsers()
    },
  })
}

export function useActivityLogs() {
  return useQuery({
    queryKey: ['admin', 'activity'],
    queryFn: async () => {
      if (USE_MOCK) return DEMO_ACTIVITY_LOGS
      return adminApi.activityLogs()
    },
  })
}

export function useAdminJobs() {
  return useQuery({
    queryKey: ['admin', 'jobs'],
    queryFn: async () => {
      if (USE_MOCK) return DEMO_JOBS
      return adminApi.listJobs()
    },
  })
}

export function useAnalyzeSatellite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (farmId: string) => satelliteApi.analyze(farmId),
    onSuccess: (_, farmId) => {
      queryClient.invalidateQueries({ queryKey: ['satellite', farmId] })
    },
  })
}

export function useCalculateIrrigation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (farmId: string) => irrigationApi.calculate(farmId),
    onSuccess: (_, farmId) => {
      queryClient.invalidateQueries({ queryKey: ['irrigation', farmId] })
    },
  })
}

export function useSendChatMessage() {
  return useMutation({
    mutationFn: chatbotApi.sendMessage,
  })
}

export function useGenerateReport() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: reportApi.generate,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reports'] }),
  })
}
