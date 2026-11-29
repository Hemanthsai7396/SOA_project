import React, { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { rentalApi } from '../../api/rentalApi'
import { equipmentApi } from '../../api/equipmentApi'
import { RentalResponse, EquipmentResponse } from '../../types/api'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import StatusBadge from '../../components/common/StatusBadge'
import Button from '../../components/common/Button'
import {
  IoCalendarOutline,
  IoChevronBack,
  IoChevronForward,
  IoFilterOutline,
  IoArrowBackOutline,
  IoAddCircleOutline,
} from 'react-icons/io5'

export const RentalCalendar: React.FC = () => {
  const [rentals, setRentals] = useState<RentalResponse[]>([])
  const [equipmentList, setEquipmentList] = useState<EquipmentResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string>('ALL')
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL')
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month')

  // Calendar Cursor
  const [currentDate, setCurrentDate] = useState<Date>(new Date())

  const fetchData = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [rData, eData] = await Promise.all([rentalApi.getAll(), equipmentApi.getAll()])
      setRentals(rData)
      setEquipmentList(eData)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch calendar bookings.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const equipmentMap = useMemo(() => {
    const map = new Map<number, EquipmentResponse>()
    equipmentList.forEach((eq) => map.set(eq.id, eq))
    return map
  }, [equipmentList])

  // Navigation handlers
  const handlePrev = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
    } else {
      setCurrentDate(new Date(currentDate.getTime() - 7 * 86400000))
    }
  }

  const handleNext = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
    } else {
      setCurrentDate(new Date(currentDate.getTime() + 7 * 86400000))
    }
  }

  const handleToday = () => {
    setCurrentDate(new Date())
  }

  // Filtered rentals
  const filteredRentals = useMemo(() => {
    return rentals.filter((r) => {
      if (selectedEquipmentId !== 'ALL' && r.equipmentId !== Number(selectedEquipmentId)) {
        return false
      }
      if (selectedStatus !== 'ALL' && r.status !== selectedStatus) {
        return false
      }
      return true
    })
  }, [rentals, selectedEquipmentId, selectedStatus])

  // Calendar Matrix Computation for Monthly View
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    const firstDayOfMonth = new Date(year, month, 1)
    const lastDayOfMonth = new Date(year, month + 1, 0)

    const startingDayIndex = firstDayOfMonth.getDay() // 0 = Sunday
    const totalDays = lastDayOfMonth.getDate()

    const days = []

    // Padding from previous month
    const prevMonthLastDay = new Date(year, month, 0).getDate()
    for (let i = startingDayIndex - 1; i >= 0; i--) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(
        prevMonthLastDay - i
      ).padStart(2, '0')}`
      days.push({
        dayNumber: prevMonthLastDay - i,
        dateStr,
        isCurrentMonth: false,
      })
    }

    // Current month days
    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(
        2,
        '0'
      )}`
      days.push({
        dayNumber: i,
        dateStr,
        isCurrentMonth: true,
      })
    }

    // Padding for next month to complete grid (multiples of 7)
    const remaining = 35 - days.length
    for (let i = 1; i <= (remaining > 0 ? remaining : 42 - days.length); i++) {
      const dateStr = `${year}-${String(month + 2).padStart(2, '0')}-${String(i).padStart(
        2,
        '0'
      )}`
      days.push({
        dayNumber: i,
        dateStr,
        isCurrentMonth: false,
      })
    }

    return days
  }, [currentDate])

  const getRentalsForDate = (dateStr: string) => {
    return filteredRentals.filter((r) => {
      return dateStr >= r.startDate && dateStr <= r.endDate
    })
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  if (isLoading) {
    return <Loading message="Loading rental operational schedules..." />
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <IoCalendarOutline className="h-7 w-7 text-amber-500" />
            <span>Heavy Machinery Rental Calendar</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Visual operational calendar of equipment leases, active jobs, and scheduled site dispatches.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/rentals/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-sm transition-all"
          >
            <IoAddCircleOutline className="h-4 w-4" />
            <span>Book Equipment</span>
          </Link>
        </div>
      </div>

      {error && <ErrorMessage title="Calendar Error" message={error} onRetry={fetchData} />}

      {/* Filter and Navigation Toolbar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        {/* Date Navigation */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Previous Month"
            >
              <IoChevronBack className="h-4 w-4" />
            </button>
            <button
              onClick={handleToday}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Today
            </button>
            <button
              onClick={handleNext}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Next Month"
            >
              <IoChevronForward className="h-4 w-4" />
            </button>
          </div>

          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <select
            value={selectedEquipmentId}
            onChange={(e) => setSelectedEquipmentId(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="ALL">All Machinery Fleet</option>
            {equipmentList.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.equipmentCode} — {eq.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="ALL">All Statuses</option>
            <option value="REQUESTED">REQUESTED</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="COMPLETED">COMPLETED</option>
          </select>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-center text-xs font-bold text-slate-500 dark:text-slate-400 py-3 uppercase tracking-wider">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800/60">
          {calendarDays.map((day, idx) => {
            const dayRentals = getRentalsForDate(day.dateStr)
            const isToday = day.dateStr === new Date().toISOString().split('T')[0]

            return (
              <div
                key={idx}
                className={`min-h-[110px] p-2 flex flex-col justify-between transition-colors ${
                  !day.isCurrentMonth
                    ? 'bg-slate-50/40 dark:bg-slate-950/40 text-slate-300 dark:text-slate-600'
                    : 'bg-white dark:bg-slate-900'
                } ${isToday ? 'ring-2 ring-inset ring-amber-500' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center justify-center text-xs font-bold ${
                      isToday
                        ? 'h-6 w-6 rounded-full bg-amber-500 text-slate-950 font-black'
                        : day.isCurrentMonth
                        ? 'text-slate-800 dark:text-slate-200'
                        : 'text-slate-400'
                    }`}
                  >
                    {day.dayNumber}
                  </span>
                  {dayRentals.length > 0 && (
                    <span className="text-[10px] text-amber-500 font-bold">
                      {dayRentals.length} Booked
                    </span>
                  )}
                </div>

                {/* Day bookings strip */}
                <div className="mt-1 space-y-1 overflow-y-auto max-h-[85px] scrollbar-thin">
                  {dayRentals.map((r) => {
                    const eq = equipmentMap.get(r.equipmentId)
                    return (
                      <Link
                        key={r.id}
                        to={`/rentals/${r.id}`}
                        className="block rounded px-1.5 py-0.5 text-[10px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 hover:bg-amber-500/20 truncate"
                        title={`${r.rentalNumber}: ${eq?.name || 'Equipment'}`}
                      >
                        {eq?.equipmentCode || `R#${r.id}`} &bull; {r.status}
                      </Link>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default RentalCalendar
