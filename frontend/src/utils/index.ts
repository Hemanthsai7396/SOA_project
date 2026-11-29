import { format, formatDistanceToNow, isToday, isTomorrow } from 'date-fns'

export function formatDate(date: string | Date | undefined): string {
  if (!date) return '—'
  try {
    return format(new Date(date), 'MMM d, yyyy')
  } catch {
    return '—'
  }
}

export function formatDateTime(date: string | Date | undefined): string {
  if (!date) return '—'
  try {
    return format(new Date(date), 'MMM d, yyyy h:mm a')
  } catch {
    return '—'
  }
}

export function formatDateRelative(date: string | Date | undefined): string {
  if (!date) return '—'
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true })
  } catch {
    return '—'
  }
}

export function formatDateSmart(date: string | Date): string {
  const d = new Date(date)
  if (isToday(d)) return 'Today'
  if (isTomorrow(d)) return 'Tomorrow'
  return format(d, 'EEE, MMM d')
}

// Re-export getStatusColor from types for legacy compatibility
export { getStatusColor } from '../types/api'


export function formatCurrency(amount: number | string | undefined): string {
  if (amount == null) return '—'
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  if (isNaN(num)) return '—'
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

/**
 * Formats a monetary amount as Indian Rupees without decimal places (compact display).
 * Example: 42500 → ₹42,500
 */
export function formatCurrencyCompact(amount: number | string | undefined): string {
  if (amount == null) return '—'
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  if (isNaN(num)) return '—'
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

export function calculateRentalTotal(dailyRate: number, days: number): number {
  return dailyRate * days
}

export function calculateDaysBetween(start: string, end: string): number {
  const startDate = new Date(start)
  const endDate = new Date(end)
  const diffTime = endDate.getTime() - startDate.getTime()
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
}

export function capFirst(str: string): string {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

export function statusToLabel(status: string): string {
  return status
    .replace(/_/g, ' ')
    .split(' ')
    .map(capFirst)
    .join(' ')
}

export function truncate(str: string, length: number): string {
  if (!str) return ''
  return str.length > length ? `${str.substring(0, length)}...` : str
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase()
}

export function getFullName(firstName: string, lastName: string): string {
  return `${firstName || ''} ${lastName || ''}`.trim()
}

export function isOverdue(date: string | Date | undefined): boolean {
  if (!date) return false
  const d = new Date(date)
  return d < new Date()
}

export function getDaysRemaining(date: string | Date | undefined): number {
  if (!date) return 0
  const d = new Date(date)
  const diffTime = d.getTime() - new Date().getTime()
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}