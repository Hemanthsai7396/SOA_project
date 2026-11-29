import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import {
  IoSpeedometerOutline,
  IoConstructOutline,
  IoCheckmarkCircleOutline,
  IoBuildOutline,
  IoAddCircleOutline,
  IoCalendarOutline,
  IoDocumentTextOutline,
  IoCarSportOutline,
  IoNavigateOutline,
  IoPeopleOutline,
  IoShieldCheckmarkOutline,
  IoCloseOutline,
} from 'react-icons/io5'

export interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { isAdmin, isContractor, user } = useAuth()
  const location = useLocation()

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
      isActive
        ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
    }`

  const subNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 px-3 py-1.5 ml-4 rounded-lg text-xs font-medium transition-colors ${
      isActive
        ? 'text-amber-600 dark:text-amber-400 font-semibold bg-amber-500/10'
        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/60 dark:hover:bg-slate-800/40'
    }`

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 flex flex-col justify-between ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto p-4 scrollbar-thin">
          {/* Header on mobile */}
          <div className="flex items-center justify-between pb-4 mb-2 border-b border-slate-100 dark:border-slate-800 lg:hidden">
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
              BuildAsset Menu
            </span>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <IoCloseOutline className="h-6 w-6" />
            </button>
          </div>

          {/* Navigation Groups */}
          <nav className="space-y-6">
            {/* Core Dashboards */}
            <div>
              <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Overview
              </div>
              <div className="space-y-1">
                <NavLink
                  to={isAdmin ? '/admin/dashboard' : '/contractor/dashboard'}
                  className={navLinkClass}
                  onClick={() => onClose()}
                >
                  <IoSpeedometerOutline className="h-4 w-4 shrink-0" />
                  <span>Dashboard</span>
                </NavLink>
              </div>
            </div>

            {/* Equipment Module */}
            <div>
              <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Fleet & Machinery
              </div>
              <div className="space-y-1">
                <NavLink to="/equipment" end className={navLinkClass} onClick={() => onClose()}>
                  <IoConstructOutline className="h-4 w-4 shrink-0" />
                  <span>All Equipment</span>
                </NavLink>

                <NavLink
                  to="/equipment?status=AVAILABLE"
                  className={subNavLinkClass}
                  onClick={() => onClose()}
                >
                  <IoCheckmarkCircleOutline className="h-3.5 w-3.5 shrink-0" />
                  <span>Available Units</span>
                </NavLink>

                <NavLink to="/maintenance" className={subNavLinkClass} onClick={() => onClose()}>
                  <IoBuildOutline className="h-3.5 w-3.5 shrink-0" />
                  <span>Maintenance Hub</span>
                </NavLink>

                {isAdmin && (
                  <NavLink to="/equipment/new" className={subNavLinkClass} onClick={() => onClose()}>
                    <IoAddCircleOutline className="h-3.5 w-3.5 shrink-0" />
                    <span>Add New Unit</span>
                  </NavLink>
                )}
              </div>
            </div>

            {/* Rental Operations */}
            <div>
              <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Rental Bookings
              </div>
              <div className="space-y-1">
                <NavLink to="/rentals" end className={navLinkClass} onClick={() => onClose()}>
                  <IoDocumentTextOutline className="h-4 w-4 shrink-0" />
                  <span>{isAdmin ? 'All Rentals' : 'My Rentals'}</span>
                </NavLink>

                <NavLink to="/rentals/new" className={subNavLinkClass} onClick={() => onClose()}>
                  <IoAddCircleOutline className="h-3.5 w-3.5 shrink-0" />
                  <span>Book Equipment</span>
                </NavLink>

                <NavLink to="/rentals/calendar" className={subNavLinkClass} onClick={() => onClose()}>
                  <IoCalendarOutline className="h-3.5 w-3.5 shrink-0" />
                  <span>Rental Calendar</span>
                </NavLink>
              </div>
            </div>

            {/* Logistics & Dispatch */}
            <div>
              <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Dispatch & Transport
              </div>
              <div className="space-y-1">
                <NavLink to="/dispatch" end className={navLinkClass} onClick={() => onClose()}>
                  <IoCarSportOutline className="h-4 w-4 shrink-0" />
                  <span>Active Dispatches</span>
                </NavLink>

                <NavLink to="/dispatch/new" className={subNavLinkClass} onClick={() => onClose()}>
                  <IoNavigateOutline className="h-3.5 w-3.5 shrink-0" />
                  <span>Create Dispatch</span>
                </NavLink>
              </div>
            </div>

            {/* Admin Management Section */}
            {isAdmin && (
              <div>
                <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-amber-500">
                  Administration
                </div>
                <div className="space-y-1">
                  <NavLink to="/admin/contractors" className={navLinkClass} onClick={() => onClose()}>
                    <IoPeopleOutline className="h-4 w-4 shrink-0" />
                    <span>Contractor Accounts</span>
                  </NavLink>

                  <NavLink to="/admin/dashboard" className={navLinkClass} onClick={() => onClose()}>
                    <IoShieldCheckmarkOutline className="h-4 w-4 shrink-0" />
                    <span>Admin Metrics</span>
                  </NavLink>
                </div>
              </div>
            )}
          </nav>
        </div>

        {/* User Card at bottom of sidebar */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs">
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex flex-col truncate">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                {user?.email || 'Authenticated User'}
              </span>
              <span className="text-[10px] font-semibold text-slate-400 uppercase">
                {user?.role || 'Guest'}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
