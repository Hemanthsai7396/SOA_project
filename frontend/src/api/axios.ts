import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

// Prefer configured VITE_API_BASE_URL. In development defaults to http://localhost:8080.
// In Vercel production, points to the Render API Gateway HTTPS endpoint.
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
})

// Request Interceptor: Attach JWT bearer token if available
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response Interceptor: Standardize error handling and handle 401/403/5xx
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; error?: string; status?: number }>) => {
    if (!error.response) {
      // Network failure or API Gateway down
      const connectionError = new Error(
        'Unable to connect to the BuildAsset API Gateway. Please verify the backend service is running.'
      )
      return Promise.reject(connectionError)
    }

    const { status, data } = error.response
    const message = data?.message || data?.error || error.message

    if (status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
        window.dispatchEvent(new CustomEvent('auth:expired'))
      }
    }

    if (status === 403) {
      const forbiddenError = new Error(
        message || 'Access denied: You do not have permission to perform this action.'
      )
      return Promise.reject(forbiddenError)
    }

    if (status === 502 || status === 503 || status === 504) {
      const gatewayError = new Error(
        'The backend service is temporarily unavailable or starting up. Please retry shortly.'
      )
      return Promise.reject(gatewayError)
    }

    const userFriendlyError = new Error(message || `Request failed with status ${status}`)
    return Promise.reject(userFriendlyError)
  }
)

export default api
