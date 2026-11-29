import { api } from './api'
import type {
  DispatchResponse,
  DispatchCreateRequest,
  DispatchStatusUpdateRequest,
  DispatchStatus,
} from '../types/api'
import type { PaginatedResponse } from '../types/api'

export class DispatchService {
  static async getDispatches(params?: {
    page?: number
    size?: number
    status?: DispatchStatus
  }): Promise<PaginatedResponse<DispatchResponse>> {
    const response = await api.getClient().get<PaginatedResponse<DispatchResponse>>('/api/dispatch', { params })
    return response.data
  }

  static async getDispatchById(id: number): Promise<DispatchResponse> {
    const response = await api.getClient().get<DispatchResponse>(`/api/dispatch/${id}`)
    return response.data
  }

  static async getDispatchesByRental(rentalId: number): Promise<DispatchResponse[]> {
    const response = await api.getClient().get<DispatchResponse[]>(
      `/api/dispatch/rental/${rentalId}`
    )
    return response.data
  }

  static async createDispatch(request: DispatchCreateRequest): Promise<DispatchResponse> {
    const response = await api.getClient().post<DispatchResponse>('/api/dispatch', request)
    return response.data
  }

  static async updateDispatchStatus(
    id: number,
    request: DispatchStatusUpdateRequest
  ): Promise<DispatchResponse> {
    const response = await api.getClient().put<DispatchResponse>(`/api/dispatch/${id}/status`, request)
    return response.data
  }

  static getStatusColor(status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
    const colorMap = {
      CREATED: 'neutral',
      ASSIGNED: 'info',
      IN_TRANSIT: 'warning',
      DELIVERED: 'success',
      CANCELLED: 'danger',
    }
    return colorMap[status as keyof typeof colorMap] || 'neutral'
  }
}

export const dispatchService = new DispatchService()