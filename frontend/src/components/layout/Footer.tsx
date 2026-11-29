import React from 'react'
import { Link } from 'react-router-dom'
import { IoConstructOutline, IoShieldCheckmarkOutline } from 'react-icons/io5'

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-6 text-xs text-slate-500 dark:text-slate-400">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500 text-slate-950 font-bold">
            <IoConstructOutline className="h-3.5 w-3.5" />
          </div>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            BuildAsset Logistics Platform
          </span>
          <span className="text-slate-400">&bull; Enterprise Fleet & Dispatch SOA</span>
        </div>

        <div className="flex items-center gap-6">
          <span className="inline-flex items-center gap-1 text-slate-400">
            <IoShieldCheckmarkOutline className="h-3.5 w-3.5 text-emerald-500" />
            <span>Stateless JWT Secured</span>
          </span>
          <Link to="/api-contract" className="hover:text-amber-500 transition-colors">
            API Contract
          </Link>
          <span className="text-slate-400">&copy; {new Date().getFullYear()} BuildAsset Logistics</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
