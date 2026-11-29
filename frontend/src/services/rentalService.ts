import { api } from './api'
import type {
  RentalResponse,
  RentalCreateRequest,
  RentalUpdateStatusRequest,
  RentalStatus,
} from '../types/api'
import type { PaginatedResponse } from '../types/api'

export class RentalService {
  static async getRentals(params?: {
    page?: number
    size?: number
    status?: RentalStatus
    contractorId?: number
  }): Promise<PaginatedResponse<RentalResponse>> {
    const response = await api.getClient().get<PaginatedResponse<RentalResponse>>('/api/rentals', { params })
    return response.data
  }

  static async getRentalById(id: number): Promise<RentalResponse> {
    const response = await api.getClient().get<RentalResponse>(`/api/rentals/${id}`)
    return response.data
  }

  static async getRentalsByContractor(contractorId: number): Promise<RentalResponse[]> {
    const response = await api.getClient().get<RentalResponse[]>(
      `/api/rentals/contractor/${contractorId}`
    )
    return response.data
  }

  static async createRental(request: RentalCreateRequest): Promise<RentalResponse> {
    const response = await api.getClient().post<RentalResponse>('/api/rentals', request)
    return response.data
  }

  static async updateRentalStatus(
    id: number,
    request: RentalUpdateStatusRequest
  ): Promise<RentalResponse> {
    const response = await api.getClient().put<RentalResponse>(`/api/rentals/${id}/status`, request)
    return response.data
  }

  static getStatusColor(status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
    const colorMap = {
      REQUESTED: 'warning',
      CONFIRMED: 'info',
      ACTIVE: 'info',
      COMPLETED: 'success',
      CANCELLED: 'danger',
    }
    return colorMap[status as keyof typeof colorMap] || 'neutral'
  }
}

export const rentalService = new RentalService()