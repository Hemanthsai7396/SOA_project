import api from './axios'
import {
  RentalResponse,
  RentalCreateRequest,
  RentalUpdateStatusRequest,
  RentalStatus,
} from '../types/api'

export const rentalApi = {
  create: async (data: RentalCreateRequest): Promise<RentalResponse> => {
    const response = await api.post<RentalResponse>('/api/rentals', data)
    return response.data
  },

  getAll: async (): Promise<RentalResponse[]> => {
    const response = await api.get<RentalResponse[]>('/api/rentals')
    return response.data
  },

  getById: async (id: number): Promise<RentalResponse> => {
    const response = await api.get<RentalResponse>(`/api/rentals/${id}`)
    return response.data
  },

  getByContractor: async (contractorId: number): Promise<RentalResponse[]> => {
    const response = await api.get<RentalResponse[]>(`/api/rentals/contractor/${contractorId}`)
    return response.data
  },

  updateStatus: async (id: number, status: RentalStatus): Promise<RentalResponse> => {
    const payload: RentalUpdateStatusRequest = { status }
    const response = await api.put<RentalResponse>(`/api/rentals/${id}/status`, payload)
    return response.data
  },
}

export default rentalApi
