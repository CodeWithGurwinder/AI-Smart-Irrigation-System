import { useQuery } from '@tanstack/react-query'
import { dashboardApi, notificationApi } from '@/lib/api'
import { DEMO_DASHBOARD, DEMO_HEALTH, DEMO_NOTIFICATIONS } from '@/lib/mock-data'

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: async () => {
      if (USE_MOCK) return DEMO_DASHBOARD
      return dashboardApi.summary()
    },
  })
}

export function useHealthOverview() {
  return useQuery({
    queryKey: ['dashboard', 'health'],
    queryFn: async () => {
      if (USE_MOCK) return DEMO_HEALTH
      return dashboardApi.healthOverview()
    },
  })
}

export function useDashboardAlerts() {
  return useQuery({
    queryKey: ['dashboard', 'alerts'],
    queryFn: async () => {
      if (USE_MOCK) return DEMO_NOTIFICATIONS.filter((n) => !n.is_read)
      return dashboardApi.alerts()
    },
  })
}

export function useNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      if (USE_MOCK) return DEMO_NOTIFICATIONS
      return notificationApi.list()
    },
  })
}

export function useUnreadCount() {
  return useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: async () => {
      if (USE_MOCK) return { count: DEMO_NOTIFICATIONS.filter((n) => !n.is_read).length }
      return notificationApi.unreadCount()
    },
  })
}
