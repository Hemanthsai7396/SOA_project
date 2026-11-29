import React from 'react'
import { statusToLabel, getStatusColor } from '../utils'

interface StatusBadgeProps {
  status: string
  color?: 'success' | 'warning' | 'danger' | 'info' | 'neutral'
}

export function StatusBadge({ status, color }: StatusBadgeProps) {
  const resolvedColor = color || getStatusColor(status)
  const label = statusToLabel(status)

  const colorClasses = {
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    info: 'badge-info',
    neutral: 'badge-neutral',
  }

  return (
    <span className={colorClasses[resolvedColor]}>
      {label}
    </span>
  )
}