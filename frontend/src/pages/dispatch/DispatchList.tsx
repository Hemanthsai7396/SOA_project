import React, { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { dispatchApi } from '../../api/dispatchApi'
import { equipmentApi } from '../../api/equipmentApi'
import { rentalApi } from '../../api/rentalApi'
import { DispatchResponse, EquipmentResponse, RentalResponse, DispatchStatus } from '../../types/api'
import Table, { Column } from '../../components/common/Table'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import StatusBadge from '../../components/common/StatusBadge'
import Pagination from '../../components/common/Pagination'
import Modal from '../../components/common/Modal'
import {
  IoCarSportOutline,
  IoSearchOutline,
  IoAddCircleOutline,
  IoNavigateOutline,
  IoLocationOutline,
  IoTimeOutline,
} from 'react-icons/io5'

export const DispatchList: React.FC = () => {
  const { isAdmin } = useAuth()
  const [dispatches, setDispatches] = useState<DispatchResponse[]>([])
  const [equipmentList, setEquipmentList] = useState<EquipmentResponse[]>([])
  const [rentals, setRentals] = useState<RentalResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  // Status Modal State
  const [selectedDispatch, setSelectedDispatch] = useState<DispatchResponse | null>(null)
  const [targetStatus, setTargetStatus] = useState<DispatchStatus>('ASSIGNED')
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [statusError, setStatusError] = useState<string | null>(null)

  const fetchDispatchData = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [dData, eData, rData] = await Promise.all([
        dispatchApi.getAll(),
        equipmentApi.getAll(),
        rentalApi.getAll(),
      ])
      setDispatches(dData)
      setEquipmentList(eData)
      setRentals(rData)
    } catch (err: any) {
      setError(err.message || 'Failed to load dispatch records.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchDispatchData()
  }, [])

  const equipmentMap = useMemo(() => {
    const map = new Map<number, EquipmentResponse>()
    equipmentList.forEach((e) => map.set(e.id, e))
    return map
  }, [equipmentList])

  const rentalMap = useMemo(() => {
    const map = new Map<number, RentalResponse>()
    rentals.forEach((r) => map.set(r.id, r))
    return map
  }, [rentals])

  const getAllowedTransitions = (current: DispatchStatus): DispatchStatus[] => {
    switch (current) {
      case 'CREATED':
        return ['ASSIGNED', 'CANCELLED']
      case 'ASSIGNED':
        return ['IN_TRANSIT', 'CANCELLED']
      case 'IN_TRANSIT':
        return ['DELIVERED']
      default:
        return []
    }
  }

  const handleUpdateStatus = async () => {
    if (!selectedDispatch) return
    setIsUpdatingStatus(true)
    setStatusError(null)
    try {
      await dispatchApi.updateStatus(selectedDispatch.id, targetStatus)
      setSelectedDispatch(null)
      fetchDispatchData()
    } catch (err: any) {
      setStatusError(err.message || 'Dispatch transition error.')
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const filteredDispatches = useMemo(() => {
    let result = [...dispatches]
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (d) =>
          d.dispatchNumber?.toLowerCase().includes(q) ||
          d.pickupLocation?.toLowerCase().includes(q) ||
          d.deliveryLocation?.toLowerCase().includes(q) ||
          equipmentMap.get(d.equipmentId)?.name?.toLowerCase().includes(q)
      )
    }
    if (statusFilter !== 'ALL') {
      result = result.filter((d) => d.status === statusFilter)
    }
    result.sort((a, b) => (b.id || 0) - (a.id || 0))
    return result
  }, [dispatches, searchQuery, statusFilter, equipmentMap])

  const paginatedDispatches = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredDispatches.slice(start, start + pageSize)
  }, [filteredDispatches, currentPage])

  const totalPages = Math.ceil(filteredDispatches.length / pageSize)

  const columns: Column<DispatchResponse>[] = [
    {
      key: 'dispatchNumber',
      header: 'Dispatch Ref #',
      render: (d) => (
        <div>
          <span className="font-mono font-bold text-amber-500">{d.dispatchNumber}</span>
          <div className="text-[10px] text-slate-400">Rental #{d.rentalId}</div>
        </div>
      ),
    },
    {
      key: 'equipment',
      header: 'Machine Dispatched',
      render: (d) => {
        const eq = equipmentMap.get(d.equipmentId)
        return (
          <div>
            <div className="font-bold text-slate-900 dark:text-slate-100">
              {eq?.name || `Equipment #${d.equipmentId}`}
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              Code: {eq?.equipmentCode || 'N/A'}
            </div>
          </div>
        )
      },
    },
    {
      key: 'route',
      header: 'Logistics Route',
      render: (d) => (
        <div className="text-xs max-w-xs">
          <div className="text-slate-500 dark:text-slate-400 truncate">
            <strong>From:</strong> {d.pickupLocation}
          </div>
          <div className="text-slate-800 dark:text-slate-200 font-semibold truncate mt-0.5">
            <strong>To:</strong> {d.deliveryLocation}
          </div>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Dispatch Date & Arrival',
      render: (d) => (
        <div className="text-xs">
          <div className="font-medium text-slate-800 dark:text-slate-200">{d.dispatchDate}</div>
          <div className="text-slate-400 text-[11px]">
            {d.estimatedArrival ? `ETA: ${d.estimatedArrival.replace('T', ' ')}` : 'ETA Unscheduled'}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (d) => <StatusBadge status={d.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (d) => (
        <div className="flex items-center justify-end gap-2">
          {isAdmin && getAllowedTransitions(d.status).length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedDispatch(d)
                setTargetStatus(getAllowedTransitions(d.status)[0])
              }}
            >
              Transition
            </Button>
          )}

          <Link
            to={`/dispatch/${d.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold text-xs hover:bg-amber-500/20 transition-colors"
          >
            <IoNavigateOutline className="h-3.5 w-3.5" />
            <span>Map & Track</span>
          </Link>
        </div>
      ),
    },
  ]

  if (isLoading) {
    return <Loading message="Loading job-site dispatches from Dispatch Service..." />
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <IoCarSportOutline className="h-7 w-7 text-amber-500" />
            <span>Job-Site Dispatch & Hauling Tracking</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Transport operations delivering heavy machinery between storage hubs and active job sites.
          </p>
        </div>

        <Link
          to="/dispatch/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-sm transition-all"
        >
          <IoAddCircleOutline className="h-4 w-4" />
          <span>Create Dispatch</span>
        </Link>
      </div>

      {error && <ErrorMessage title="Dispatch Service Error" message={error} onRetry={fetchDispatchData} />}

      {/* Filter toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-8">
          <Input
            placeholder="Search dispatch ref, machine, pickup, delivery site..."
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
            <option value="CREATED">CREATED</option>
            <option value="ASSIGNED">ASSIGNED</option>
            <option value="IN_TRANSIT">IN_TRANSIT</option>
            <option value="DELIVERED">DELIVERED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      <Table columns={columns} data={paginatedDispatches} emptyMessage="No dispatches found." />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredDispatches.length}
        itemsPerPage={pageSize}
        onPageChange={setCurrentPage}
      />

      {/* Admin Status Transition Modal */}
      {isAdmin && selectedDispatch && (
        <Modal
          isOpen={!!selectedDispatch}
          onClose={() => setSelectedDispatch(null)}
          title={`Transition Dispatch #${selectedDispatch.dispatchNumber}`}
          description={`Current status: ${selectedDispatch.status}`}
        >
          <div className="space-y-4 text-xs">
            {statusError && (
              <div className="p-3 rounded-lg bg-red-50 text-red-600 border border-red-200">
                {statusError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Allowed Target Status:
              </label>
              <select
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value as DispatchStatus)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                {getAllowedTransitions(selectedDispatch.status).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Transitioning to <code>IN_TRANSIT</code> automatically updates equipment status to <code>DISPATCHED</code>.
                Transitioning to <code>DELIVERED</code> updates equipment to <code>RENTED</code>.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button variant="secondary" size="sm" onClick={() => setSelectedDispatch(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                isLoading={isUpdatingStatus}
                onClick={handleUpdateStatus}
              >
                Confirm Dispatch Transition
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default DispatchList
