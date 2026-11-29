import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { dispatchApi } from '../../api/dispatchApi'
import { equipmentApi } from '../../api/equipmentApi'
import { rentalApi } from '../../api/rentalApi'
import {
  DispatchResponse,
  EquipmentResponse,
  RentalResponse,
  DispatchStatus,
} from '../../types/api'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import StatusBadge from '../../components/common/StatusBadge'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import MapView from '../../components/maps/MapView'
import {
  IoCarSportOutline,
  IoArrowBackOutline,
  IoLocationOutline,
  IoTimeOutline,
  IoConstructOutline,
  IoDocumentTextOutline,
  IoCheckmarkCircleOutline,
  IoShieldCheckmarkOutline,
  IoInformationCircleOutline,
} from 'react-icons/io5'

export const DispatchTracking: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { isAdmin } = useAuth()

  const [dispatch, setDispatch] = useState<DispatchResponse | null>(null)
  const [equipment, setEquipment] = useState<EquipmentResponse | null>(null)
  const [rental, setRental] = useState<RentalResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Status Modal State
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)
  const [targetStatus, setTargetStatus] = useState<DispatchStatus>('ASSIGNED')
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [statusError, setStatusError] = useState<string | null>(null)

  const fetchDispatchDetail = async () => {
    if (!id) return
    setIsLoading(true)
    setError(null)
    try {
      const dData = await dispatchApi.getById(Number(id))
      setDispatch(dData)

      // Fetch equipment details
      try {
        const eData = await equipmentApi.getById(dData.equipmentId)
        setEquipment(eData)
      } catch {
        // Equipment may be unavailable
      }

      // Fetch rental details
      try {
        const rData = await rentalApi.getById(dData.rentalId)
        setRental(rData)
      } catch {
        // Rental details fallback
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load dispatch tracking record.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchDispatchDetail()
  }, [id])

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
    if (!dispatch) return
    setIsUpdatingStatus(true)
    setStatusError(null)
    try {
      const updated = await dispatchApi.updateStatus(dispatch.id, targetStatus)
      setDispatch(updated)
      setIsStatusModalOpen(false)
      fetchDispatchDetail()
    } catch (err: any) {
      setStatusError(err.message || 'Dispatch status transition error.')
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  if (isLoading) {
    return <Loading message="Connecting to Dispatch Service and loading route telemetry..." />
  }

  if (error || !dispatch) {
    return (
      <div className="space-y-4">
        <Link to="/dispatch" className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <IoArrowBackOutline className="h-4 w-4" />
          <span>Back to Dispatches</span>
        </Link>
        <ErrorMessage
          title="Dispatch Record Not Found"
          message={error || 'Unable to retrieve dispatch details.'}
          onRetry={fetchDispatchDetail}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/dispatch"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <IoArrowBackOutline className="h-4 w-4" />
          <span>Back to Dispatches</span>
        </Link>

        {isAdmin && getAllowedTransitions(dispatch.status).length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setTargetStatus(getAllowedTransitions(dispatch.status)[0])
              setIsStatusModalOpen(true)
            }}
          >
            Update Dispatch Status
          </Button>
        )}
      </div>

      {/* Main Tracking Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="font-mono text-sm font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-lg">
                {dispatch.dispatchNumber}
              </span>
              <StatusBadge status={dispatch.status} />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              {equipment?.name || `Machinery Asset #${dispatch.equipmentId}`}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Dispatch Reference ID: {dispatch.id} &bull; Linked Rental:{' '}
              <Link to={`/rentals/${dispatch.rentalId}`} className="text-amber-500 hover:underline">
                #{rental?.rentalNumber || dispatch.rentalId}
              </Link>
            </p>
          </div>

          <div className="flex flex-col sm:items-end text-xs">
            <span className="text-slate-400 font-semibold uppercase text-[10px]">
              Scheduled Dispatch Date
            </span>
            <span className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {dispatch.dispatchDate}
            </span>
            {dispatch.estimatedArrival && (
              <span className="text-slate-500 mt-1 flex items-center gap-1 text-[11px]">
                <IoTimeOutline className="h-3.5 w-3.5" />
                ETA: {dispatch.estimatedArrival.replace('T', ' ')}
              </span>
            )}
          </div>
        </div>

        {/* Route Origin & Destination */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span>Carrier Pickup Origin (Yard)</span>
            </span>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {dispatch.pickupLocation}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>Job Site Delivery Destination</span>
            </span>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {dispatch.deliveryLocation}
            </div>
          </div>
        </div>

        {/* Map View Integration */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Interactive OpenStreetMap Route Visualization
          </h3>
          <MapView
            pickupLocation={dispatch.pickupLocation}
            deliveryLocation={dispatch.deliveryLocation}
            currentStatus={dispatch.status}
            height="380px"
          />
        </div>

        {/* Dispatch Notes / Special Instructions */}
        {dispatch.notes && (
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Hauling Notes & Carrier Instructions
            </span>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{dispatch.notes}</p>
          </div>
        )}
      </div>

      {/* Admin Transition Modal */}
      {isAdmin && (
        <Modal
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          title={`Transition Dispatch #${dispatch.dispatchNumber}`}
          description={`Current status: ${dispatch.status}`}
        >
          <div className="space-y-4 text-xs">
            {statusError && (
              <div className="p-3 rounded-lg bg-red-50 text-red-600 border border-red-200">
                {statusError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Target Dispatch Status:
              </label>
              <select
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value as DispatchStatus)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                {getAllowedTransitions(dispatch.status).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Transitioning to <code>IN_TRANSIT</code> marks equipment as <code>DISPATCHED</code>.
                Transitioning to <code>DELIVERED</code> marks equipment as <code>RENTED</code>.
              </p>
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
                Apply Dispatch Status
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default DispatchTracking
