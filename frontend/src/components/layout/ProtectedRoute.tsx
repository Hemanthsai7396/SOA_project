import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import Loading from '../common/Loading'

export interface ProtectedRouteProps {
  children: React.ReactElement
  requiredRole?: 'ADMIN' | 'CONTRACTOR'
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
}) => {
  const { isAuthenticated, isLoading, user } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <Loading fullScreen message="Verifying authentication session..." />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requiredRole && user?.role !== requiredRole && user?.role !== 'ADMIN') {
    return <Navigate to="/403" replace />
  }

  return children
}

export const AdminRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  return <ProtectedRoute requiredRole="ADMIN">{children}</ProtectedRoute>
}

export const ContractorRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  return <ProtectedRoute requiredRole="CONTRACTOR">{children}</ProtectedRoute>
}

export default ProtectedRoute
