import React, { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { contractorApi } from '../../api/contractorApi'
import { equipmentApi } from '../../api/equipmentApi'
import { rentalApi } from '../../api/rentalApi'
import { dispatchApi } from '../../api/dispatchApi'
import {
  ContractorResponse,
  EquipmentResponse,
  RentalResponse,
  DispatchResponse,
} from '../../types/api'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import StatusBadge from '../../components/common/StatusBadge'
import {
  IoShieldCheckmarkOutline,
  IoPeopleOutline,
  IoConstructOutline,
  IoDocumentTextOutline,
  IoCarSportOutline,
  IoBuildOutline,
  IoCashOutline,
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
  AreaChart,
  Area,
} from 'recharts'

export const AdminDashboard: React.FC = () => {
  const [contractors, setContractors] = useState<ContractorResponse[]>([])
  const [equipment, setEquipment] = useState<EquipmentResponse[]>([])
  const [rentals, setRentals] = useState<RentalResponse[]>([])
  const [dispatches, setDispatches] = useState<DispatchResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAdminData = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [cData, eData, rData, dData] = await Promise.all([
        contractorApi.getAll(),
        equipmentApi.getAll(),
        rentalApi.getAll(),
        dispatchApi.getAll(),
      ])
      setContractors(cData)
      setEquipment(eData)
      setRentals(rData)
      setDispatches(dData)
    } catch (err: any) {
      setError(err.message || 'Failed to load enterprise administrative metrics.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAdminData()
  }, [])

  // Equipment Metrics
  const availableEquipment = useMemo(
    () => equipment.filter((e) => e.status === 'AVAILABLE'),
    [equipment]
  )
  const rentedEquipment = useMemo(
    () => equipment.filter((e) => e.status === 'RENTED'),
    [equipment]
  )
  const dispatchedEquipment = useMemo(
    () => equipment.filter((e) => e.status === 'DISPATCHED'),
    [equipment]
  )
  const maintenanceEquipment = useMemo(
    () => equipment.filter((e) => e.status === 'MAINTENANCE'),
    [equipment]
  )

  // Rental Metrics
  const activeRentals = useMemo(
    () => rentals.filter((r) => r.status === 'ACTIVE'),
    [rentals]
  )
  const pendingRentals = useMemo(
    () => rentals.filter((r) => r.status === 'REQUESTED'),
    [rentals]
  )

  // Dispatch Metrics
  const activeDispatches = useMemo(
    () => dispatches.filter((d) => ['CREATED', 'ASSIGNED', 'IN_TRANSIT'].includes(d.status)),
    [dispatches]
  )

  // Financial / Revenue total
  const totalRentalValue = useMemo(() => {
    return rentals.reduce((acc, r) => acc + (Number(r.totalAmount) || 0), 0)
  }, [rentals])

  // Chart: Equipment Status Distribution
  const equipmentStatusData = useMemo(() => {
    const statuses = ['AVAILABLE', 'RENTED', 'DISPATCHED', 'MAINTENANCE', 'UNAVAILABLE']
    return statuses.map((status) => ({
      name: status,
      count: equipment.filter((e) => e.status === status).length,
    }))
  }, [equipment])

  const EQ_COLORS: Record<string, string> = {
    AVAILABLE: '#10b981',
    RENTED: '#3b82f6',
    DISPATCHED: '#f59e0b',
    MAINTENANCE: '#a855f7',
    UNAVAILABLE: '#f43f5e',
  }

  // Chart: Rental Revenue Trend
  const rentalTrendData = useMemo(() => {
    const byDate: Record<string, number> = {}
    rentals.forEach((r) => {
      const dateKey = r.startDate || '2026-10-01'
      byDate[dateKey] = (byDate[dateKey] || 0) + Number(r.totalAmount || 0)
    })
    return Object.entries(byDate)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [rentals])

  if (isLoading) {
    return <Loading message="Aggregating enterprise platform metrics..." />
  }

  if (error) {
    return (
      <ErrorMessage
        title="Admin Dashboard Unavailable"
        message={error}
        onRetry={fetchAdminData}
      />
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <IoShieldCheckmarkOutline className="h-7 w-7 text-amber-500" />
            <span>Enterprise Fleet & Contractor Command Center</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Global administrative overview of contractors, machinery, rental pipeline, and transport dispatches.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/equipment/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-sm transition-all"
          >
            <IoAddCircleOutline className="h-4 w-4" />
            <span>Add Machinery</span>
          </Link>
          <Link
            to="/admin/contractors"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
          >
            <IoPeopleOutline className="h-4 w-4" />
            <span>Manage Contractors</span>
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid (Section 21 requirements) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Total Contractors
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white mt-1">
            {contractors.length}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Registered partner firms</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Total Equipment
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white mt-1">
            {equipment.length}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Fleet asset inventory</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Available Units
          </div>
          <div className="text-3xl font-black text-emerald-500 mt-1">
            {availableEquipment.length}
          </div>
          <div className="text-[10px] text-emerald-600/80 font-semibold mt-1">Ready for booking</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Rented Units
          </div>
          <div className="text-3xl font-black text-blue-500 mt-1">
            {rentedEquipment.length}
          </div>
          <div className="text-[10px] text-blue-600/80 font-semibold mt-1">Under active contracts</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Dispatched Fleet
          </div>
          <div className="text-3xl font-black text-amber-500 mt-1">
            {dispatchedEquipment.length}
          </div>
          <div className="text-[10px] text-amber-600/80 font-semibold mt-1">En route or on site</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            In Maintenance
          </div>
          <div className="text-3xl font-black text-purple-500 mt-1">
            {maintenanceEquipment.length}
          </div>
          <div className="text-[10px] text-purple-600/80 font-semibold mt-1">Shop inspection / repairs</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Active Rentals
          </div>
          <div className="text-3xl font-black text-indigo-500 mt-1">
            {activeRentals.length}
          </div>
          <div className="text-[10px] text-indigo-600/80 font-semibold mt-1">Operating on site</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Pending Rentals
          </div>
          <div className="text-3xl font-black text-amber-500 mt-1">
            {pendingRentals.length}
          </div>
          <div className="text-[10px] text-amber-600/80 font-semibold mt-1">Requires admin confirm</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Active Dispatches
          </div>
          <div className="text-3xl font-black text-sky-500 mt-1">
            {activeDispatches.length}
          </div>
          <div className="text-[10px] text-sky-600/80 font-semibold mt-1">Transport operations</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Contract Volume
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white mt-1">
            ₹{totalRentalValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Total booked leases</div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Equipment Status Distribution */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
            Fleet Asset Status Distribution
          </h3>
          <p className="text-xs text-slate-400 mb-4">Availability vs. leased vs. maintenance units</p>

          <div className="h-64 w-full">
            {equipment.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={equipmentStatusData}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {equipmentStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={EQ_COLORS[entry.name] || '#94a3b8'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No equipment records in database.
              </div>
            )}
          </div>
        </div>

        {/* Rental Trends / Revenue Area Chart */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
            Rental Value Trend Line
          </h3>
          <p className="text-xs text-slate-400 mb-4">Daily aggregate booking value commitment</p>

          <div className="h-64 w-full">
            {rentalTrendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={rentalTrendData}>
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                    formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Booking Value']}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#f59e0b"
                    fill="#f59e0b"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No rental bookings recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Action Pipelines */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pending Rentals requiring Admin action */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <IoDocumentTextOutline className="h-4 w-4 text-amber-500" />
              <span>Pending Rental Requests ({pendingRentals.length})</span>
            </h3>
            <Link to="/rentals" className="text-xs font-semibold text-amber-500 hover:text-amber-600">
              Manage all &rarr;
            </Link>
          </div>

          {pendingRentals.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              All rental requests have been reviewed and approved.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingRentals.slice(0, 5).map((r) => (
                <div
                  key={r.id}
                  className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      Rental #{r.rentalNumber}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                      Contractor ID: {r.contractorId} &bull; Equipment ID: {r.equipmentId} ({r.durationDays} days)
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      ₹{Number(r.totalAmount).toLocaleString('en-IN')}
                    </span>
                    <Link
                      to={`/rentals/${r.id}`}
                      className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-colors"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Registered Contractors */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <IoPeopleOutline className="h-4 w-4 text-sky-500" />
              <span>Partner Contractor Accounts ({contractors.length})</span>
            </h3>
            <Link to="/admin/contractors" className="text-xs font-semibold text-amber-500 hover:text-amber-600">
              Manage accounts &rarr;
            </Link>
          </div>

          {contractors.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No contractors registered yet.</p>
          ) : (
            <div className="space-y-3">
              {contractors.slice(0, 5).map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between text-xs"
                >
                  <div className="truncate mr-2">
                    <div className="font-bold text-slate-900 dark:text-slate-100 truncate">
                      {c.companyName}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 text-[11px] truncate mt-0.5">
                      ID: <span className="font-mono font-bold text-amber-500">#{c.id}</span> &bull; {c.firstName} {c.lastName} &bull; {c.email}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <StatusBadge status={c.role} />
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

export default AdminDashboard
