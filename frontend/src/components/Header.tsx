import React from 'react'
import { FiSearch, FiBell, FiUser } from 'react-icons/fi'

interface HeaderProps {
  className?: string
  title?: string
  actions?: React.ReactNode
}

export function Header({
  className = '',
  title = '',
  actions = null,
}: HeaderProps) {
  return (
    <header className={`sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-card/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-card/80 ${className}`}>
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
          <FiSearch className="h-4 w-4 text-slate-500" />
        </div>
        <input
          type="text"
          placeholder="Search assets, contractors, rentals..."
          className="flex-1 rounded-lg border border-border px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          readOnly
        />
      </div>
      <div className="flex-1">
        {title && (
          <>
            <h2 className="page-title">{title}</h2>
            <p className="page-subtitle text-sm text-text-muted">Manage and track your resources</p>
          </>
        )}
      </div>
      <div className="flex items-center gap-3">{actions}</div>
    </header>
  )
}