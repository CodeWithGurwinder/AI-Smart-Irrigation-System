import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/layout/app-layout'
import { AuthLayout } from '@/components/layout/auth-layout'
import { ProtectedRoute, PublicRoute } from '@/components/layout/protected-route'

import { LoginPage } from '@/features/auth/pages/login-page'
import { RegisterPage } from '@/features/auth/pages/register-page'
import { ForgotPasswordPage } from '@/features/auth/pages/forgot-password-page'
import { OtpLoginPage } from '@/features/auth/pages/otp-login-page'
import { EmailVerificationPage } from '@/features/auth/pages/email-verification-page'
import { AdminLoginPage } from '@/features/auth/pages/admin-login-page'

import { DashboardPage } from '@/features/dashboard/pages/dashboard-page'
import { FarmsListPage } from '@/features/farms/pages/farms-list-page'
import { FarmCreatePage } from '@/features/farms/pages/farm-create-page'
import { FarmDetailPage } from '@/features/farms/pages/farm-detail-page'
import { FarmEditPage } from '@/features/farms/pages/farm-edit-page'
import { SatellitePage } from '@/features/satellite/pages/satellite-page'
import { AnalyticsPage } from '@/features/analytics/pages/analytics-page'
import { IrrigationPage } from '@/features/irrigation/pages/irrigation-page'
import { WeatherPage } from '@/features/weather/pages/weather-page'
import { ReportsPage } from '@/features/reports/pages/reports-page'
import { NotificationsPage } from '@/features/notifications/pages/notifications-page'
import { ChatbotPage } from '@/features/chatbot/pages/chatbot-page'

import { AdminDashboardPage } from '@/features/admin/pages/admin-dashboard-page'
import { AdminUsersPage } from '@/features/admin/pages/admin-users-page'
import { AdminFarmsPage } from '@/features/admin/pages/admin-farms-page'
import { AdminSatellitePage } from '@/features/admin/pages/admin-satellite-page'
import { AdminPredictionsPage } from '@/features/admin/pages/admin-predictions-page'
import { AdminReportsPage } from '@/features/admin/pages/admin-reports-page'
import { AdminActivityPage } from '@/features/admin/pages/admin-activity-page'

export const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
          { path: '/forgot-password', element: <ForgotPasswordPage /> },
          { path: '/otp-login', element: <OtpLoginPage /> },
          { path: '/verify-email', element: <EmailVerificationPage /> },
          { path: '/admin/login', element: <AdminLoginPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/farms', element: <FarmsListPage /> },
          { path: '/farms/new', element: <FarmCreatePage /> },
          { path: '/farms/:farmId', element: <FarmDetailPage /> },
          { path: '/farms/:farmId/edit', element: <FarmEditPage /> },
          { path: '/satellite', element: <SatellitePage /> },
          { path: '/analytics', element: <AnalyticsPage /> },
          { path: '/irrigation', element: <IrrigationPage /> },
          { path: '/weather', element: <WeatherPage /> },
          { path: '/reports', element: <ReportsPage /> },
          { path: '/notifications', element: <NotificationsPage /> },
          { path: '/chatbot', element: <ChatbotPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/admin', element: <AdminDashboardPage /> },
          { path: '/admin/users', element: <AdminUsersPage /> },
          { path: '/admin/farms', element: <AdminFarmsPage /> },
          { path: '/admin/satellite', element: <AdminSatellitePage /> },
          { path: '/admin/predictions', element: <AdminPredictionsPage /> },
          { path: '/admin/reports', element: <AdminReportsPage /> },
          { path: '/admin/activity', element: <AdminActivityPage /> },
        ],
      },
    ],
  },
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
])
