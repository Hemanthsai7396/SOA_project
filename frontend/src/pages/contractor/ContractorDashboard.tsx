import React, { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { rentalApi } from '../../api/rentalApi'
import { dispatchApi } from '../../api/dispatchApi'
import { equipmentApi } from '../../api/equipmentApi'
import { RentalResponse, DispatchResponse, EquipmentResponse } from '../../types/api'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import StatusBadge from '../../components/common/StatusBadge'
import {
  IoSpeedometerOutline,
  IoConstructOutline,
  IoDocumentTextOutline,
  IoCarSportOutline,
  IoTimeOutline,
  IoCashOutline,
  IoArrowForwardOutline,
  IoCalendarOutline,
  IoAddCircleOutline,
} from 'react-icons/io5'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'

export const ContractorDashboard: React.FC = () => {
  const { user } = useAuth()
  const [rentals, setRentals] = useState<RentalResponse[]>([])
  const [dispatches, setDispatches] = useState<DispatchResponse[]>([])
  const [equipmentList, setEquipmentList] = useState<EquipmentResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [rentalsData, dispatchesData, equipmentData] = await Promise.all([
        rentalApi.getAll(),
        dispatchApi.getAll(),
        equipmentApi.getAll(),
      ])
      setRentals(rentalsData)
      setDispatches(dispatchesData)
      setEquipmentList(equipmentData)
    } catch (err: any) {
      setError(err.message || 'Failed to load contractor operational data.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Equipment lookup map
  const equipmentMap = useMemo(() => {
    const map = new Map<number, EquipmentResponse>()
    equipmentList.forEach((eq) => map.set(eq.id, eq))
    return map
  }, [equipmentList])

  // Calculated Metrics
  const activeRentals = useMemo(
    () => rentals.filter((r) => r.status === 'ACTIVE'),
    [rentals]
  )
  const pendingRequests = useMemo(
    () => rentals.filter((r) => r.status === 'REQUESTED'),
    [rentals]
  )
  const confirmedRentals = useMemo(
    () => rentals.filter((r) => r.status === 'CONFIRMED'),
    [rentals]
  )
  const activeDispatches = useMemo(
    () => dispatches.filter((d) => ['CREATED', 'ASSIGNED', 'IN_TRANSIT'].includes(d.status)),
    [dispatches]
  )

  const totalSpent = useMemo(() => {
    return rentals.reduce((acc, r) => acc + (Number(r.totalAmount) || 0), 0)
  }, [rentals])

  // Status chart data
  const statusDistribution = useMemo(() => {
    const counts: Record<string, number> = {}
    rentals.forEach((r) => {
      counts[r.status] = (counts[r.status] || 0) + 1
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [rentals])

  const COLORS = ['#f59e0b', '#0ea5e9', '#6366f1', '#10b981', '#f43f5e']

  // Monthly spending chart data
  const monthlySpending = useMemo(() => {
    const months: Record<string, number> = {}
    rentals.forEach((r) => {
      const month = r.startDate ? r.startDate.substring(0, 7) : 'Recent'
      months[month] = (months[month] || 0) + Number(r.totalAmount || 0)
    })
    return Object.entries(months).map(([month, total]) => ({ month, total }))
  }, [rentals])

  if (isLoading) {
    return <Loading message="Loading contractor fleet & rental metrics..." />
  }

  if (error) {
    return (
      <ErrorMessage
        title="Dashboard Error"
        message={error}
        onRetry={fetchData}
      />
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <IoSpeedometerOutline className="h-7 w-7 text-amber-500" />
            <span>Contractor Operational Dashboard</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Welcome back, <strong className="text-slate-700 dark:text-slate-200">{user?.email}</strong>. Active equipment leases and live dispatch status.
          </p>
          {user?.contractorId && (
            <p className="text-xs text-slate-400 mt-0.5">
              Contractor ID: <span className="font-mono font-bold text-amber-500">#{user.contractorId}</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/rentals/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-sm transition-all"
          >
            <IoAddCircleOutline className="h-4 w-4" />
            <span>Book Equipment</span>
          </Link>
          <Link
            to="/dispatch/new"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
          >
            <IoCarSportOutline className="h-4 w-4" />
            <span>Request Dispatch</span>
          </Link>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Active Rentals
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {activeRentals.length}
          </div>
          <div className="text-[10px] text-emerald-500 font-semibold mt-1">On Job Sites</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Pending Approval
          </div>
          <div className="text-2xl font-black text-amber-500 mt-1">
            {pendingRequests.length}
          </div>
          <div className="text-[10px] text-amber-600/80 font-semibold mt-1">Requested</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Confirmed / Next
          </div>
          <div className="text-2xl font-black text-sky-500 mt-1">
            {confirmedRentals.length}
          </div>
          <div className="text-[10px] text-sky-600/80 font-semibold mt-1">Awaiting dispatch</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Active Dispatches
          </div>
          <div className="text-2xl font-black text-indigo-500 mt-1">
            {activeDispatches.length}
          </div>
          <div className="text-[10px] text-indigo-500 font-semibold mt-1">In Transit / Assigned</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Total Rentals
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {rentals.length}
          </div>
          <div className="text-[10px] text-slate-400 font-semibold mt-1">Lifetime</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Total Value
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            ₹{totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[10px] text-slate-400 font-semibold mt-1">Committed</div>
        </div>
      </div>

      {/* Visual Analytics / Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Monthly spending bar chart */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Monthly Rental Commitment
              </h3>
              <p className="text-xs text-slate-400">Total spending across equipment bookings</p>
            </div>
          </div>

          <div className="h-64 w-full">
            {monthlySpending.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySpending} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                    formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Total Spent']}
                  />
                  <Bar dataKey="total" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No rental billing data recorded yet.
              </div>
            )}
          </div>
        </div>

        {/* Rental Status Pie chart */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
            Rental Status Breakdown
          </h3>
          <p className="text-xs text-slate-400 mb-4">Current state of your bookings</p>

          <div className="h-56 w-full">
            {statusDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                  >
                    {statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                    formatter={(value) => <span className="text-slate-700 dark:text-slate-300 font-medium">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No bookings registered yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Active Equipment & Dispatches Tables */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Active Rentals Quick View */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <IoConstructOutline className="h-4 w-4 text-amber-500" />
              <span>Current & Upcoming Leases</span>
            </h3>
            <Link to="/rentals" className="text-xs font-semibold text-amber-500 hover:text-amber-600">
              View all &rarr;
            </Link>
          </div>

          {rentals.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              No equipment rentals booked yet.{' '}
              <Link to="/rentals/new" className="text-amber-500 font-semibold underline">
                Book your first machine
              </Link>
            </p>
          ) : (
            <div className="space-y-3">
              {rentals.slice(0, 4).map((rental) => {
                const eq = equipmentMap.get(rental.equipmentId)
                return (
                  <div
                    key={rental.id}
                    className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100">
                        {eq?.name || `Equipment #${rental.equipmentId}`}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                        {rental.rentalNumber} &bull; {rental.startDate} &rarr; {rental.endDate} ({rental.durationDays}d)
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        ₹{Number(rental.totalAmount).toLocaleString('en-IN')}
                      </span>
                      <StatusBadge status={rental.status} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Active Dispatches Quick View */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <IoCarSportOutline className="h-4 w-4 text-sky-500" />
              <span>Active Dispatch Operations</span>
            </h3>
            <Link to="/dispatch" className="text-xs font-semibold text-amber-500 hover:text-amber-600">
              View all &rarr;
            </Link>
          </div>

          {dispatches.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              No dispatches currently scheduled. Dispatches can be created for ACTIVE rentals.
            </p>
          ) : (
            <div className="space-y-3">
              {dispatches.slice(0, 4).map((dispatch) => (
                <div
                  key={dispatch.id}
                  className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between text-xs"
                >
                  <div className="truncate mr-2">
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      {dispatch.dispatchNumber}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 text-[11px] truncate mt-0.5">
                      To: {dispatch.deliveryLocation}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={dispatch.status} />
                    <Link
                      to={`/dispatch/${dispatch.id}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                      title="Track Dispatch"
                    >
                      <IoArrowForwardOutline className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ContractorDashboard
