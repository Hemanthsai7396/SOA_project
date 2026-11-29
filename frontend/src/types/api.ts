export type Role = 'CONTRACTOR' | 'ADMIN'
export type EquipmentStatus = 'AVAILABLE' | 'RENTED' | 'DISPATCHED' | 'MAINTENANCE' | 'UNAVAILABLE'
export type RentalStatus = 'REQUESTED' | 'CONFIRMED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'
export type DispatchStatus = 'CREATED' | 'ASSIGNED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED'

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  tokenType: string
  contractorId: number
  email: string
  role: string
}

export interface ContractorResponse {
  id: number
  firstName: string
  lastName: string
  email: string
  phone: string
  companyName: string
  address: string
  role: Role
  createdAt: string
}

export interface ContractorRegistrationRequest {
  firstName: string
  lastName: string
  email: string
  password: string
  phone: string
  companyName: string
  address?: string
}

export interface ContractorUpdateRequest extends Omit<ContractorRegistrationRequest, 'password'> {
  password?: string
}

export interface EquipmentResponse {
  id: number
  equipmentCode: string
  name: string
  description: string
  category: string
  brand: string
  model: string
  dailyRate: number
  status: EquipmentStatus
  location: string
  createdAt: string
  updatedAt: string
}

export interface EquipmentCreateRequest {
  equipmentCode: string
  name: string
  description?: string
  category: string
  brand?: string
  model?: string
  dailyRate: number
  location: string
}

export interface EquipmentUpdateRequest extends Omit<EquipmentCreateRequest, 'dailyRate'> {
  dailyRate: number
}

export interface EquipmentStatusUpdateRequest {
  status: EquipmentStatus
}

export interface RentalResponse {
  id: number
  rentalNumber: string
  contractorId: number
  equipmentId: number
  startDate: string
  endDate: string
  durationDays: number
  dailyRate: number
  totalAmount: number
  status: RentalStatus
  createdAt: string
  updatedAt: string
}

export interface RentalCreateRequest {
  contractorId: number
  equipmentId: number
  startDate: string
  endDate: string
}

export interface RentalUpdateStatusRequest {
  status: RentalStatus
}

export interface DispatchResponse {
  id: number
  dispatchNumber: string
  rentalId: number
  equipmentId: number
  contractorId: number
  pickupLocation: string
  deliveryLocation: string
  dispatchDate: string
  estimatedArrival: string
  status: DispatchStatus
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface DispatchCreateRequest {
  rentalId: number
  pickupLocation: string
  deliveryLocation: string
  dispatchDate: string
  estimatedArrival?: string
  notes?: string
}

export interface DispatchStatusUpdateRequest {
  status: DispatchStatus
}

export interface ErrorResponse {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
}

export interface PaginatedResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type StatusColorMap = Record<string, 'success' | 'warning' | 'danger' | 'info' | 'neutral'>

export const STATUS_COLORS: StatusColorMap = {
  // Equipment
  AVAILABLE: 'success',
  RENTED: 'info',
  DISPATCHED: 'warning',
  MAINTENANCE: 'danger',
  UNAVAILABLE: 'neutral',
  // Rental
  REQUESTED: 'warning',
  CONFIRMED: 'info',
  ACTIVE: 'info',
  COMPLETED: 'success',
  CANCELLED: 'danger',
  // Dispatch
  CREATED: 'neutral',
  ASSIGNED: 'info',
  IN_TRANSIT: 'warning',
  DELIVERED: 'success',
  // Roles
  CONTRACTOR: 'neutral',
  ADMIN: 'danger',
}

export function getStatusColor(status: string): StatusColorMap[keyof StatusColorMap] {
  return STATUS_COLORS[status.toUpperCase()] || 'neutral'
}

export const EQUIPMENT_CATEGORIES = [
  'Excavators',
  'Loaders',
  'Bulldozers',
  'Cranes',
  'Trucks',
  'Compactors',
  'Generators',
  'Pumps',
  'Scaffolding',
  'Other',
] as const

export type EquipmentCategory = typeof EQUIPMENT_CATEGORIES[number]