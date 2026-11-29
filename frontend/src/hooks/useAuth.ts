import { useAuth as useAuthContext } from '../context/AuthContext'
import type { AuthContextType } from '../context/AuthContext'

export type { AuthContextType }

export function useAuth(): AuthContextType {
  return useAuthContext()
}

export function useIsAuthenticated() {
  return useAuthContext().isAuthenticated
}

export function useCurrentUser() {
  return useAuthContext().user
}

export function useIsAdmin() {
  return useAuthContext().isAdmin
}

export function useIsContractor() {
  return useAuthContext().isContractor
}

export function useContractorId() {
  return useAuthContext().user?.contractorId
}

export function useEmail() {
  return useAuthContext().user?.email
}