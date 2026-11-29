import { api } from './api'
import type {
  ContractorResponse,
  ContractorRegistrationRequest,
  ContractorUpdateRequest,
  LoginRequest,
  LoginResponse,
  PaginatedResponse,
} from '../types/api'

export class ContractorService {
  static async login(request: LoginRequest): Promise<LoginResponse> {
    const response = await api.getClient().post<LoginResponse>('/api/contractors/login', request)
    if (response.data.token) {
      api.setAuthToken(response.data.token)
      localStorage.setItem('auth_user', JSON.stringify(response.data))
    }
    return response.data
  }

  static async register(request: ContractorRegistrationRequest): Promise<ContractorResponse> {
    const response = await api.getClient().post<ContractorResponse>('/api/contractors/register', request)
    return response.data
  }

  static async getAllContractors(params?: {
    page?: number
    size?: number
  }): Promise<PaginatedResponse<ContractorResponse>> {
    const response = await api.getClient().get<PaginatedResponse<ContractorResponse>>('/api/contractors', { params })
    return response.data
  }

  static async getContractorById(id: number): Promise<ContractorResponse> {
    const response = await api.getClient().get<ContractorResponse>(`/api/contractors/${id}`)
    return response.data
  }

  static async updateContractor(
    id: number,
    request: ContractorUpdateRequest
  ): Promise<ContractorResponse> {
    const response = await api.getClient().put<ContractorResponse>(`/api/contractors/${id}`, request)
    return response.data
  }

  static async deleteContractor(id: number): Promise<void> {
    await api.getClient().delete(`/api/contractors/${id}`)
  }

  static async logout(): void {
    api.setAuthToken(null)
    localStorage.removeItem('auth_user')
  }

  static getCurrentUser(): LoginResponse | null {
    const user = localStorage.getItem('auth_user')
    return user ? JSON.parse(user) : null
  }
}

export const contractorService = new ContractorService()