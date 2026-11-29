import api from './axios'
import {
  EquipmentResponse,
  EquipmentCreateRequest,
  EquipmentUpdateRequest,
  EquipmentStatusUpdateRequest,
  EquipmentStatus,
} from '../types/api'

export const equipmentApi = {
  getAll: async (): Promise<EquipmentResponse[]> => {
    const response = await api.get<EquipmentResponse[]>('/api/equipment')
    return response.data
  },

  getAvailable: async (): Promise<EquipmentResponse[]> => {
    const response = await api.get<EquipmentResponse[]>('/api/equipment/available')
    return response.data
  },

  getByCategory: async (category: string): Promise<EquipmentResponse[]> => {
    const response = await api.get<EquipmentResponse[]>(`/api/equipment/category/${encodeURIComponent(category)}`)
    return response.data
  },

  getById: async (id: number): Promise<EquipmentResponse> => {
    const response = await api.get<EquipmentResponse>(`/api/equipment/${id}`)
    return response.data
  },

  create: async (data: EquipmentCreateRequest): Promise<EquipmentResponse> => {
    const response = await api.post<EquipmentResponse>('/api/equipment', data)
    return response.data
  },

  update: async (id: number, data: EquipmentUpdateRequest): Promise<EquipmentResponse> => {
    const response = await api.put<EquipmentResponse>(`/api/equipment/${id}`, data)
    return response.data
  },

  updateStatus: async (id: number, status: EquipmentStatus): Promise<EquipmentResponse> => {
    const payload: EquipmentStatusUpdateRequest = { status }
    const response = await api.patch<EquipmentResponse>(`/api/equipment/${id}/status`, payload)
    return response.data
  },

  delete: async (id: number): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/api/equipment/${id}`)
    return response.data
  },

  deleteEquipment: async (id: number): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/api/equipment/${id}`)
    return response.data
  },
}

export default equipmentApi
