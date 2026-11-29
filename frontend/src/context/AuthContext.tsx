import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { ReactNode } from 'react'
import { authApi } from '../api/authApi'
import type {
  LoginRequest,
  LoginResponse,
  ContractorRegistrationRequest,
  ContractorResponse,
} from '../types/api'

export interface AuthContextType {
  user: LoginResponse | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  isAdmin: boolean
  isContractor: boolean
  error: string | null
  login: (credentials: LoginRequest) => Promise<LoginResponse>
  register: (data: ContractorRegistrationRequest) => Promise<ContractorResponse>
  logout: () => void
  clearError: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LoginResponse | null>(() => {
    try {
      const stored = localStorage.getItem('user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('token') || null
  })

  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    setError(null)
  }, [])

  // Listen for auto-logout triggered by 401 response interceptor
  useEffect(() => {
    const handleExpired = () => {
      logout()
    }
    window.addEventListener('auth:expired', handleExpired)
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [logout])

  const login = useCallback(async (credentials: LoginRequest): Promise<LoginResponse> => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await authApi.login(credentials)
      localStorage.setItem('token', response.token)
      localStorage.setItem('user', JSON.stringify(response))
      setToken(response.token)
      setUser(response)
      return response
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Login failed. Please check your credentials.'
      setError(msg)
      throw new Error(msg)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const register = useCallback(
    async (data: ContractorRegistrationRequest): Promise<ContractorResponse> => {
      setIsLoading(true)
      setError(null)
      try {
        const response = await authApi.register(data)
        return response
      } catch (err: any) {
        const msg = err.response?.data?.message || err.message || 'Registration failed.'
        setError(msg)
        throw new Error(msg)
      } finally {
        setIsLoading(false)
      }
    },
    []
  )

  const clearError = useCallback(() => setError(null), [])

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token && !!user,
    isLoading,
    isAdmin: user?.role === 'ADMIN',
    isContractor: user?.role === 'CONTRACTOR',
    error,
    login,
    register,
    logout,
    clearError,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}