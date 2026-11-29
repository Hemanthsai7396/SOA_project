import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import Loading from './components/common/Loading'

// Layout
import Layout from './components/layout/Layout'
import { ProtectedRoute, AdminRoute, ContractorRoute } from './components/layout/ProtectedRoute'

// Lazy-loaded Pages for production performance code splitting
const LandingPage = lazy(() => import('./pages/public/LandingPage'))
const ApiContractPage = lazy(() => import('./pages/public/ApiContractPage'))
const LoginPage = lazy(() => import('./pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'))

// Dashboards
const ContractorDashboard = lazy(() => import('./pages/contractor/ContractorDashboard'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const ContractorsManagement = lazy(() => import('./pages/admin/ContractorsManagement'))

// Equipment
const EquipmentList = lazy(() => import('./pages/equipment/EquipmentList'))
const EquipmentDetail = lazy(() => import('./pages/equipment/EquipmentDetail'))
const EquipmentCreate = lazy(() => import('./pages/equipment/EquipmentCreate'))

// Rentals
const RentalsList = lazy(() => import('./pages/rentals/RentalsList'))
const RentalBooking = lazy(() => import('./pages/rentals/RentalBooking'))
const RentalDetail = lazy(() => import('./pages/rentals/RentalDetail'))
const RentalCalendar = lazy(() => import('./pages/rentals/RentalCalendar'))

// Dispatch
const DispatchList = lazy(() => import('./pages/dispatch/DispatchList'))
const DispatchCreate = lazy(() => import('./pages/dispatch/DispatchCreate'))
const DispatchTracking = lazy(() => import('./pages/dispatch/DispatchTracking'))

// Maintenance & Errors
const MaintenancePage = lazy(() => import('./pages/maintenance/MaintenancePage'))
const Error401 = lazy(() => import('./pages/error/ErrorPage').then((m) => ({ default: m.Error401 })))
const Error403 = lazy(() => import('./pages/error/ErrorPage').then((m) => ({ default: m.Error403 })))
const Error404 = lazy(() => import('./pages/error/ErrorPage').then((m) => ({ default: m.Error404 })))
const Error500 = lazy(() => import('./pages/error/ErrorPage').then((m) => ({ default: m.Error500 })))
const Error503 = lazy(() => import('./pages/error/ErrorPage').then((m) => ({ default: m.Error503 })))

// Helper component to redirect /dashboard to role-appropriate screen
const DashboardRedirect: React.FC = () => {
  const { user } = useAuth()
  if (user?.role === 'ADMIN') {
    return <Navigate to="/admin/dashboard" replace />
  }
  return <Navigate to="/contractor/dashboard" replace />
}

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loading fullScreen message="Loading BuildAsset Logistics..." />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/api-contract" element={<ApiContractPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Authenticated Application Layout */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* Dashboard router */}
            <Route path="/dashboard" element={<DashboardRedirect />} />
            <Route path="/contractor/dashboard" element={<ContractorDashboard />} />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/contractors"
              element={
                <AdminRoute>
                  <ContractorsManagement />
                </AdminRoute>
              }
            />

            {/* Equipment Routes */}
            <Route path="/equipment" element={<EquipmentList />} />
            <Route
              path="/equipment/new"
              element={
                <AdminRoute>
                  <EquipmentCreate />
                </AdminRoute>
              }
            />
            <Route path="/equipment/:id" element={<EquipmentDetail />} />

            {/* Rentals Routes */}
            <Route path="/rentals" element={<RentalsList />} />
            <Route path="/rentals/new" element={<RentalBooking />} />
            <Route path="/rentals/calendar" element={<RentalCalendar />} />
            <Route path="/rentals/:id" element={<RentalDetail />} />

            {/* Dispatch Routes */}
            <Route path="/dispatch" element={<DispatchList />} />
            <Route path="/dispatch/new" element={<DispatchCreate />} />
            <Route path="/dispatch/:id" element={<DispatchTracking />} />

            {/* Maintenance Hub */}
            <Route path="/maintenance" element={<MaintenancePage />} />
          </Route>

          {/* Explicit Error Routes */}
          <Route path="/401" element={<Error401 />} />
          <Route path="/403" element={<Error403 />} />
          <Route path="/404" element={<Error404 />} />
          <Route path="/500" element={<Error500 />} />
          <Route path="/503" element={<Error503 />} />

          {/* Catch-all 404 Route */}
          <Route path="*" element={<Error404 />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App