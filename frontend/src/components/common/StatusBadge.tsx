import React from 'react'
import { clsx } from 'clsx'

export interface StatusBadgeProps {
  status: string
  className?: string
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const normalized = (status || '').toUpperCase()

  const colorStyles: Record<string, string> = {
    // Equipment statuses
    AVAILABLE: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    RENTED: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    DISPATCHED: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    MAINTENANCE: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    UNAVAILABLE: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',

    // Rental statuses
    REQUESTED: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    CONFIRMED: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
    ACTIVE: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    COMPLETED: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    CANCELLED: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',

    // Dispatch statuses
    CREATED: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
    ASSIGNED: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
    IN_TRANSIT: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    DELIVERED: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',

    // Roles
    ADMIN: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
    CONTRACTOR: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  }

  const dotStyles: Record<string, string> = {
    AVAILABLE: 'bg-emerald-500',
    RENTED: 'bg-blue-500',
    DISPATCHED: 'bg-amber-500 animate-pulse',
    MAINTENANCE: 'bg-purple-500',
    UNAVAILABLE: 'bg-rose-500',
    REQUESTED: 'bg-amber-500',
    CONFIRMED: 'bg-sky-500',
    ACTIVE: 'bg-indigo-500',
    COMPLETED: 'bg-emerald-500',
    CANCELLED: 'bg-rose-500',
    CREATED: 'bg-slate-500',
    ASSIGNED: 'bg-sky-500',
    IN_TRANSIT: 'bg-amber-500 animate-pulse',
    DELIVERED: 'bg-emerald-500',
  }

  const selectedClass =
    colorStyles[normalized] || 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20'
  const dotClass = dotStyles[normalized] || 'bg-slate-400'

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border',
        selectedClass,
        className
      )}
    >
      <span className={clsx('h-1.5 w-1.5 rounded-full', dotClass)} />
      {normalized.replace(/_/g, ' ')}
    </span>
  )
}

export default StatusBadge
