import { api } from './api'
import type {
  EquipmentResponse,
  EquipmentCreateRequest,
  EquipmentUpdateRequest,
  EquipmentStatusUpdateRequest,
  EquipmentCategory,
} from '../types/api'
import type { PaginatedResponse } from '../types/api'

export class EquipmentService {
  static async getAllEquipment(params?: {
    page?: number
    size?: number
    category?: EquipmentCategory
    status?: string
  }): Promise<PaginatedResponse<EquipmentResponse>> {
    const response = await api.getClient().get<PaginatedResponse<EquipmentResponse>>('/api/equipment', { params })
    return response.data
  }

  static async getEquipmentById(id: number): Promise<EquipmentResponse> {
    const response = await api.getClient().get<EquipmentResponse>(`/api/equipment/${id}`)
    return response.data
  }

  static async createEquipment(request: EquipmentCreateRequest): Promise<EquipmentResponse> {
    const response = await api.getClient().post<EquipmentResponse>('/api/equipment', request)
    return response.data
  }

  static async updateEquipment(
    id: number,
    request: EquipmentUpdateRequest
  ): Promise<EquipmentResponse> {
    const response = await api.getClient().put<EquipmentResponse>(`/api/equipment/${id}`, request)
    return response.data
  }

  static async updateEquipmentStatus(
    id: number,
    request: EquipmentStatusUpdateRequest
  ): Promise<EquipmentResponse> {
    const response = await api.getClient().patch<EquipmentResponse>(`/api/equipment/${id}/status`, request)
    return response.data
  }

  static async deleteEquipment(id: number): Promise<void> {
    await api.getClient().delete(`/api/equipment/${id}`)
  }

  static async getAvailableEquipment(): Promise<EquipmentResponse[]> {
    const response = await api.getClient().get<EquipmentResponse[]>('/api/equipment/available')
    return response.data
  }

  static async getEquipmentByCategory(category: EquipmentCategory): Promise<EquipmentResponse[]> {
    const response = await api.getClient().get<EquipmentResponse[]>(`/api/equipment/category/${category}`)
    return response.data
  }

  static getStatusColor(status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
    const colorMap = {
      AVAILABLE: 'success',
      RENTED: 'info',
      DISPATCHED: 'warning',
      MAINTENANCE: 'danger',
      UNAVAILABLE: 'neutral',
    }
    return colorMap[status as keyof typeof colorMap] || 'neutral'
  }
}

export const equipmentService = new EquipmentService()