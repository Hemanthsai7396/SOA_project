import api from './axios'
import { ContractorResponse, ContractorUpdateRequest } from '../types/api'

export const contractorApi = {
  getAll: async (): Promise<ContractorResponse[]> => {
    const response = await api.get<ContractorResponse[]>('/api/contractors')
    return response.data
  },

  getById: async (id: number): Promise<ContractorResponse> => {
    const response = await api.get<ContractorResponse>(`/api/contractors/${id}`)
    return response.data
  },

  update: async (id: number, data: ContractorUpdateRequest): Promise<ContractorResponse> => {
    const response = await api.put<ContractorResponse>(`/api/contractors/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/api/contractors/${id}`)
    return response.data
  },
}

export default contractorApi
