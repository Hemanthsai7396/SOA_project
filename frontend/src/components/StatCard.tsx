import React from 'react'
import { LuTrendingUp, LuTrendingDown, LuMinus } from 'react-icons/lu'
import classNames from 'clsx'

interface StatCardProps {
  title: string
  value: string | number
  change?: number
  changeLabel?: string
  icon: React.ReactNode
  iconBg: string
  iconColor: string
  children?: React.ReactNode
}

export function StatCard({
  title,
  value,
  change,
  changeLabel = 'vs last month',
  icon,
  iconBg,
  iconColor,
  children,
}: StatCardProps) {
  const hasChange = change !== undefined && change !== 0
  const isPositive = change !== undefined && change > 0

  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text-muted">{title}</p>
          <p className="mt-1 text-2xl font-bold text-text">{value}</p>
          {children && <p className="mt-2 text-sm text-text-muted">{children}</p>}
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBg}`}>
          <span className={iconColor}>{icon}</span>
        </div>
      </div>
      {hasChange && (
        <div className="mt-3 flex items-center gap-1 text-sm">
          <span className={classNames('font-medium', isPositive ? 'text-emerald-600' : 'text-red-600')}>
            {isPositive ? <LuTrendingUp className="h-3.5 w-3.5" /> : <LuTrendingDown className="h-3.5 w-3.5" />}
            {Math.abs(change)}%
          </span>
          <span className="text-text-muted">{changeLabel}</span>
        </div>
      )}
      {!hasChange && change !== undefined && (
        <div className="mt-3 flex items-center gap-1 text-sm">
          <span className="text-text-muted"><LuMinus className="h-3.5 w-3.5" /> No change</span>
        </div>
      )}
    </div>
  )
}

function classNames(...args: (string | false | undefined)[]) {
  return args.filter(Boolean).join(' ')
}