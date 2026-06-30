import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/stores/auth-context'
import { LoadingPage } from '@/components/common/loading-page'

interface ProtectedRouteProps {
  allowedRoles?: Array<'farmer' | 'admin' | 'agronomist'>
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isLoggedIn, isLoading, user } = useAuth()
  const location = useLocation()

  if (isLoading) return <LoadingPage />

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export function PublicRoute() {
  const { isLoggedIn, isLoading, user } = useAuth()

  if (isLoading) return <LoadingPage />

  if (isLoggedIn) {
    const redirect = user?.role === 'admin' ? '/admin' : '/dashboard'
    return <Navigate to={redirect} replace />
  }

  return <Outlet />
}
