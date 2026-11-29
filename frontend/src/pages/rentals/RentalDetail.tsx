import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { rentalApi } from '../../api/rentalApi'
import { equipmentApi } from '../../api/equipmentApi'
import { dispatchApi } from '../../api/dispatchApi'
import {
  RentalResponse,
  EquipmentResponse,
  DispatchResponse,
  RentalStatus,
} from '../../types/api'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import StatusBadge from '../../components/common/StatusBadge'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import {
  IoDocumentTextOutline,
  IoArrowBackOutline,
  IoConstructOutline,
  IoCalendarOutline,
  IoCashOutline,
  IoCarSportOutline,
  IoNavigateOutline,
  IoArrowForwardOutline,
  IoInformationCircleOutline,
} from 'react-icons/io5'

export const RentalDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()

  const [rental, setRental] = useState<RentalResponse | null>(null)
  const [equipment, setEquipment] = useState<EquipmentResponse | null>(null)
  const [dispatches, setDispatches] = useState<DispatchResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Status Modal State
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)
  const [targetStatus, setTargetStatus] = useState<RentalStatus>('CONFIRMED')
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [statusError, setStatusError] = useState<string | null>(null)

  const fetchRentalData = async () => {
    if (!id) return
    setIsLoading(true)
    setError(null)
    try {
      const rentalData = await rentalApi.getById(Number(id))
      setRental(rentalData)

      // Fetch equipment details
      try {
        const eqData = await equipmentApi.getById(rentalData.equipmentId)
        setEquipment(eqData)
      } catch {
        // Equipment may be deleted or inaccessible
      }

      // Fetch dispatches for this rental
      try {
        const dispatchData = await dispatchApi.getByRental(rentalData.id)
        setDispatches(dispatchData)
      } catch {
        setDispatches([])
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch rental record.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchRentalData()
  }, [id])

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

  const handleUpdateStatus = async () => {
    if (!rental) return
    setIsUpdatingStatus(true)
    setStatusError(null)
    try {
      const updated = await rentalApi.updateStatus(rental.id, targetStatus)
      setRental(updated)
      setIsStatusModalOpen(false)
      fetchRentalData()
    } catch (err: any) {
      setStatusError(err.message || 'Status transition error.')
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  if (isLoading) {
    return <Loading message="Loading rental lease details from Rental Service..." />
  }

  if (error || !rental) {
    return (
      <div className="space-y-4">
        <Link to="/rentals" className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <IoArrowBackOutline className="h-4 w-4" />
          <span>Back to Rentals</span>
        </Link>
        <ErrorMessage
          title="Rental Record Not Found"
          message={error || 'Unable to retrieve this rental.'}
          onRetry={fetchRentalData}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <Link
          to="/rentals"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <IoArrowBackOutline className="h-4 w-4" />
          <span>Back to Rentals</span>
        </Link>

        {isAdmin && getAllowedTransitions(rental.status).length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setTargetStatus(getAllowedTransitions(rental.status)[0])
              setIsStatusModalOpen(true)
            }}
          >
            Update Rental Status
          </Button>
        )}
      </div>

      {/* Main Rental Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="font-mono text-sm font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-lg">
                {rental.rentalNumber}
              </span>
              <StatusBadge status={rental.status} />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              {equipment?.name || `Equipment #${rental.equipmentId}`}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Contractor Account #{rental.contractorId} &bull; Booking ID: {rental.id}
            </p>
          </div>

          <div className="flex flex-col sm:items-end">
            <span className="text-xs text-slate-400 font-medium">Total Lease Amount</span>
            <div className="text-3xl font-black text-slate-900 dark:text-white mt-0.5">
              ₹{Number(rental.totalAmount).toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-400 mt-0.5">
              ₹{Number(rental.dailyRate).toLocaleString('en-IN')} &times; {rental.durationDays} days
            </span>

            {rental.status === 'ACTIVE' && (
              <div className="mt-3">
                <Link
                  to={`/dispatch/new?rentalId=${rental.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-md transition-all"
                >
                  <IoNavigateOutline className="h-4 w-4" />
                  <span>Schedule Site Dispatch</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Breakdown Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
            <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
              Start Date
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {rental.startDate}
            </span>
          </div>

          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
            <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
              End Date
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {rental.endDate}
            </span>
          </div>

          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
            <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
              Duration
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {rental.durationDays} Billing Days
            </span>
          </div>

          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
            <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
              Rate Applied
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
              ₹{Number(rental.dailyRate).toLocaleString('en-IN')} / day
            </span>
          </div>
        </div>

        {/* Machinery Info Card */}
        {equipment && (
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/40 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 font-bold">
                <IoConstructOutline className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  {equipment.name} ({equipment.equipmentCode})
                </div>
                <div className="text-slate-500 text-[11px]">
                  Yard: {equipment.location} &bull; Make: {equipment.brand || 'Heavy Duty'}
                </div>
              </div>
            </div>
            <Link
              to={`/equipment/${equipment.id}`}
              className="text-xs font-semibold text-amber-500 hover:text-amber-600"
            >
              Machine Specs &rarr;
            </Link>
          </div>
        )}

        {/* Dispatches linked to this rental */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <IoCarSportOutline className="h-4 w-4 text-sky-500" />
              <span>Job-Site Dispatches ({dispatches.length})</span>
            </h3>
            {rental.status === 'ACTIVE' && (
              <Link
                to={`/dispatch/new?rentalId=${rental.id}`}
                className="text-xs font-bold text-amber-500 hover:text-amber-600"
              >
                + New Dispatch
              </Link>
            )}
          </div>

          {dispatches.length === 0 ? (
            <p className="text-xs text-slate-400 py-3">
              {rental.status === 'ACTIVE'
                ? 'No dispatches created yet. You can create a dispatch for this active rental now.'
                : 'Dispatches can only be created once a rental is CONFIRMED and marked ACTIVE.'}
            </p>
          ) : (
            <div className="space-y-2">
              {dispatches.map((d) => (
                <div
                  key={d.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">{d.dispatchNumber}</div>
                    <div className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                      From: {d.pickupLocation} &rarr; To: {d.deliveryLocation}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <StatusBadge status={d.status} />
                    <Link
                      to={`/dispatch/${d.id}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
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

      {/* Admin Status Transition Modal */}
      {isAdmin && (
        <Modal
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          title={`Update Rental #${rental.rentalNumber}`}
          description={`Current status: ${rental.status}`}
        >
          <div className="space-y-4 text-xs">
            {statusError && (
              <div className="p-3 rounded-lg bg-red-50 text-red-600 border border-red-200">
                {statusError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Target Transition State:
              </label>
              <select
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value as RentalStatus)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                {getAllowedTransitions(rental.status).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button variant="secondary" size="sm" onClick={() => setIsStatusModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                isLoading={isUpdatingStatus}
                onClick={handleUpdateStatus}
              >
                Apply Transition
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default RentalDetail
