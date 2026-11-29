import api from './axios'
import {
  LoginRequest,
  LoginResponse,
  ContractorRegistrationRequest,
  ContractorResponse,
} from '../types/api'

export const authApi = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/api/contractors/login', credentials)
    return response.data
  },

  register: async (data: ContractorRegistrationRequest): Promise<ContractorResponse> => {
    const response = await api.post<ContractorResponse>('/api/contractors/register', data)
    return response.data
  },

  getProfile: async (id: number): Promise<ContractorResponse> => {
    const response = await api.get<ContractorResponse>(`/api/contractors/${id}`)
    return response.data
  },
}

export default authApi
