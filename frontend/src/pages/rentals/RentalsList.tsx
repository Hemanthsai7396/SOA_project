import React, { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { rentalApi } from '../../api/rentalApi'
import { equipmentApi } from '../../api/equipmentApi'
import { RentalResponse, EquipmentResponse, RentalStatus } from '../../types/api'
import Table, { Column } from '../../components/common/Table'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import StatusBadge from '../../components/common/StatusBadge'
import Pagination from '../../components/common/Pagination'
import Modal from '../../components/common/Modal'
import {
  IoDocumentTextOutline,
  IoSearchOutline,
  IoAddCircleOutline,
  IoEyeOutline,
  IoCalendarOutline,
  IoNavigateOutline,
  IoCheckmarkDoneOutline,
} from 'react-icons/io5'

export const RentalsList: React.FC = () => {
  const { isAdmin, user } = useAuth()
  const [rentals, setRentals] = useState<RentalResponse[]>([])
  const [equipmentList, setEquipmentList] = useState<EquipmentResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  // Status Update Modal (Admin only)
  const [selectedRental, setSelectedRental] = useState<RentalResponse | null>(null)
  const [targetStatus, setTargetStatus] = useState<RentalStatus>('CONFIRMED')
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [statusModalError, setStatusModalError] = useState<string | null>(null)

  const fetchRentalsData = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [rData, eData] = await Promise.all([rentalApi.getAll(), equipmentApi.getAll()])
      setRentals(rData)
      setEquipmentList(eData)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch rentals.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchRentalsData()
  }, [])

  const equipmentMap = useMemo(() => {
    const map = new Map<number, EquipmentResponse>()
    equipmentList.forEach((eq) => map.set(eq.id, eq))
    return map
  }, [equipmentList])

  // Allowed transitions per backend state machine
  const getAllowedTransitions = (current: RentalStatus): RentalStatus[] => {
    switch (current) {
      case 'REQUESTED':
        return ['CONFIRMED', 'CANCELLED']
      case 'CONFIRMED':
        return ['ACTIVE', 'CANCELLED']
      case 'ACTIVE':
        return ['COMPLETED']
      default:
        return []
    }
  }

  const handleOpenStatusModal = (rental: RentalResponse) => {
    setSelectedRental(rental)
    const allowed = getAllowedTransitions(rental.status)
    if (allowed.length > 0) {
      setTargetStatus(allowed[0])
    }
    setStatusModalError(null)
  }

  const handleUpdateStatus = async () => {
    if (!selectedRental) return
    setIsUpdatingStatus(true)
    setStatusModalError(null)
    try {
      await rentalApi.updateStatus(selectedRental.id, targetStatus)
      setSelectedRental(null)
      fetchRentalsData()
    } catch (err: any) {
      setStatusModalError(err.message || 'Failed to update rental status transition.')
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  // Filtered & Paginated
  const filteredRentals = useMemo(() => {
    let result = [...rentals]
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (r) =>
          r.rentalNumber?.toLowerCase().includes(q) ||
          String(r.contractorId).includes(q) ||
          equipmentMap.get(r.equipmentId)?.name?.toLowerCase().includes(q)
      )
    }
    if (statusFilter !== 'ALL') {
      result = result.filter((r) => r.status === statusFilter)
    }
    // Sort latest first
    result.sort((a, b) => (b.id || 0) - (a.id || 0))
    return result
  }, [rentals, searchQuery, statusFilter, equipmentMap])

  const paginatedRentals = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredRentals.slice(start, start + pageSize)
  }, [filteredRentals, currentPage])

  const totalPages = Math.ceil(filteredRentals.length / pageSize)

  const columns: Column<RentalResponse>[] = [
    {
      key: 'rentalNumber',
      header: 'Rental Ref #',
      render: (r) => (
        <div>
          <span className="font-mono font-bold text-amber-500">{r.rentalNumber}</span>
          <div className="text-[10px] text-slate-400">ID: {r.id}</div>
        </div>
      ),
    },
    {
      key: 'equipment',
      header: 'Equipment',
      render: (r) => {
        const eq = equipmentMap.get(r.equipmentId)
        return (
          <div>
            <div className="font-bold text-slate-900 dark:text-slate-100">
              {eq?.name || `Equipment #${r.equipmentId}`}
            </div>
            <div className="text-xs text-slate-500 font-mono">
              {eq?.equipmentCode || 'Code Unavailable'} &bull; Daily: ₹{Number(r.dailyRate).toLocaleString('en-IN')}
            </div>
          </div>
        )
      },
    },
    {
      key: 'contractorId',
      header: 'Contractor',
      render: (r) => (
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Account #{r.contractorId}
        </span>
      ),
    },
    {
      key: 'dates',
      header: 'Duration & Period',
      render: (r) => (
        <div className="text-xs">
          <div className="font-medium text-slate-800 dark:text-slate-200">
            {r.startDate} &rarr; {r.endDate}
          </div>
          <div className="text-slate-400 text-[11px]">{r.durationDays} billing days</div>
        </div>
      ),
    },
    {
      key: 'totalAmount',
      header: 'Total Amount',
      render: (r) => (
        <span className="font-bold text-slate-900 dark:text-slate-100">
          ₹{Number(r.totalAmount).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-2">
          {isAdmin && getAllowedTransitions(r.status).length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleOpenStatusModal(r)}
            >
              Transition
            </Button>
          )}

          {r.status === 'ACTIVE' && (
            <Link
              to={`/dispatch/new?rentalId=${r.id}`}
              className="inline-flex items-center gap-1 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 hover:bg-sky-500/20 px-2.5 py-1 text-xs font-semibold transition-colors"
              title="Schedule Site Dispatch"
            >
              <IoNavigateOutline className="h-3.5 w-3.5" />
              <span>Dispatch</span>
            </Link>
          )}

          <Link
            to={`/rentals/${r.id}`}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Rental Details"
          >
            <IoEyeOutline className="h-4 w-4" />
          </Link>
        </div>
      ),
    },
  ]

  if (isLoading) {
    return <Loading message="Loading rental bookings from Rental Service..." />
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <IoDocumentTextOutline className="h-7 w-7 text-amber-500" />
            <span>{isAdmin ? 'Enterprise Rental Contracts' : 'My Rental Bookings'}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isAdmin
              ? 'Complete list of all equipment leases across registered contracting firms.'
              : 'Manage equipment rental requests, confirmed leases, and active job-site dispatches.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/rentals/calendar"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            <IoCalendarOutline className="h-4 w-4" />
            <span>Booking Calendar</span>
          </Link>
          <Link
            to="/rentals/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-sm transition-all"
          >
            <IoAddCircleOutline className="h-4 w-4" />
            <span>Book Equipment</span>
          </Link>
        </div>
      </div>

      {error && <ErrorMessage title="Rental Service Error" message={error} onRetry={fetchRentalsData} />}

      {/* Filter toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-8">
          <Input
            placeholder="Search by rental number, equipment name, contractor ID..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
            leftIcon={<IoSearchOutline className="h-4 w-4" />}
          />
        </div>

        <div className="lg:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="ALL">All Statuses</option>
            <option value="REQUESTED">REQUESTED</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <Table columns={columns} data={paginatedRentals} emptyMessage="No rentals found." />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredRentals.length}
        itemsPerPage={pageSize}
        onPageChange={setCurrentPage}
      />

      {/* Admin Status Transition Modal */}
      {isAdmin && selectedRental && (
        <Modal
          isOpen={!!selectedRental}
          onClose={() => setSelectedRental(null)}
          title={`Transition Rental #${selectedRental.rentalNumber}`}
          description={`Current status: ${selectedRental.status}`}
        >
          <div className="space-y-4 text-xs">
            {statusModalError && (
              <div className="p-3 rounded-lg bg-red-50 text-red-600 border border-red-200">
                {statusModalError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Allowed Next State:
              </label>
              <select
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value as RentalStatus)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                {getAllowedTransitions(selectedRental.status).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Transitioning to <code>COMPLETED</code> or <code>CANCELLED</code> automatically releases equipment status back to <code>AVAILABLE</code> in Equipment Service.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button variant="secondary" size="sm" onClick={() => setSelectedRental(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                isLoading={isUpdatingStatus}
                onClick={handleUpdateStatus}
              >
                Confirm Status Transition
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default RentalsList
