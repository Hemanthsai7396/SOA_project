import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../context/ThemeContext'
import { LuMenu, LuX, LuSun, LuMoon, LuLogOut, LuBuilding, LuTruck, LuBox, LuFileText, LuSettings, LuUser } from 'react-icons/lu'
import classNames from 'clsx'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LuFileText },
  { name: 'Contractors', href: '/contractors', icon: LuBuilding },
  { name: 'Equipment', href: '/equipment', icon: LuBox },
  { name: 'Rentals', href: '/rentals', icon: LuTruck },
  { name: 'Dispatches', href: '/dispatches', icon: LuFileText },
]

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-border bg-card">
        <div className="flex h-16 items-center gap-3 px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <LuTruck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-text">BuildAsset</h1>
            <p className="text-xs text-text-muted">Asset Management</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link
                key={item.name}
                to={item.href}
                className={classNames(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-text-muted hover:bg-slate-100 hover:text-text'
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-text">
              {user?.email?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 truncate">
              <p className="text-sm font-medium text-text">{user?.email}</p>
              <p className="text-xs text-text-muted capitalize">{user?.role?.toLowerCase()}</p>
            </div>
            <button
              onClick={logout}
              className="rounded-lg p-2 text-text-muted hover:bg-red-50 hover:text-red-600"
            >
              <LuLogOut className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={toggleTheme}
            className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-text-muted hover:bg-slate-100 hover:text-text"
          >
            {theme === 'light' ? <LuMoon className="h-4 w-4" /> : <LuSun className="h-4 w-4" />}
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>
        </div>
      </header>

      <div className="pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-card/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-card/80">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden rounded-lg p-2 text-text-muted hover:bg-slate-100 hover:text-text"
          >
            <LuMenu className="h-5 w-5" />
          </button>
          <div className="hidden h-8 border-r border-border lg:block" />
          <div className="flex-1">
            <h2 className="page-title">Welcome back</h2>
            <p className="page-subtitle">Here's what's happening with your assets today</p>
          </div>
        </header>

        <main className="min-h-[calc(100vh-4rem)] p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed inset-y-0 left-0 z-40 w-72 border-r border-border bg-card lg:hidden"
          >
            <div className="flex h-16 items-center justify-between px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                  <LuTruck className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-text">BuildAsset</h1>
                </div>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-2 text-text-muted hover:bg-slate-100 hover:text-text"
              >
                <LuX className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-1 px-3">
              {navigation.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={classNames(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-text-muted hover:bg-slate-100 hover:text-text'
                    )}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}