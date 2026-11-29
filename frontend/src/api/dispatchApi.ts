import api from './axios'
import {
  DispatchResponse,
  DispatchCreateRequest,
  DispatchStatusUpdateRequest,
  DispatchStatus,
} from '../types/api'

export const dispatchApi = {
  create: async (data: DispatchCreateRequest): Promise<DispatchResponse> => {
    const response = await api.post<DispatchResponse>('/api/dispatch', data)
    return response.data
  },

  getAll: async (): Promise<DispatchResponse[]> => {
    const response = await api.get<DispatchResponse[]>('/api/dispatch')
    return response.data
  },

  getById: async (id: number): Promise<DispatchResponse> => {
    const response = await api.get<DispatchResponse>(`/api/dispatch/${id}`)
    return response.data
  },

  getByRental: async (rentalId: number): Promise<DispatchResponse[]> => {
    const response = await api.get<DispatchResponse[]>(`/api/dispatch/rental/${rentalId}`)
    return response.data
  },

  updateStatus: async (id: number, status: DispatchStatus): Promise<DispatchResponse> => {
    const payload: DispatchStatusUpdateRequest = { status }
    const response = await api.put<DispatchResponse>(`/api/dispatch/${id}/status`, payload)
    return response.data
  },
}

export default dispatchApi
