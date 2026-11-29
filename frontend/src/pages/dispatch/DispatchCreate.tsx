import React, { useEffect, useState, useMemo } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { rentalApi } from '../../api/rentalApi'
import { dispatchApi } from '../../api/dispatchApi'
import { equipmentApi } from '../../api/equipmentApi'
import { RentalResponse, EquipmentResponse } from '../../types/api'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import StatusBadge from '../../components/common/StatusBadge'
import {
  IoCarSportOutline,
  IoArrowBackOutline,
  IoLocationOutline,
  IoAlertCircleOutline,
  IoCheckmarkCircleOutline,
  IoInformationCircleOutline,
} from 'react-icons/io5'

export const DispatchCreate: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()

  const preselectedRentalId = searchParams.get('rentalId')

  const [rentals, setRentals] = useState<RentalResponse[]>([])
  const [equipmentList, setEquipmentList] = useState<EquipmentResponse[]>([])
  const [selectedRentalId, setSelectedRentalId] = useState<number | null>(
    preselectedRentalId ? Number(preselectedRentalId) : null
  )

  const today = new Date().toISOString().split('T')[0]

  const [formData, setFormData] = useState({
    pickupLocation: 'Main Depot Yard Bay 1',
    deliveryLocation: '',
    dispatchDate: today,
    estimatedArrival: '',
    notes: '',
  })

  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [backendError, setBackendError] = useState<string | null>(null)

  useEffect(() => {
    const loadPrerequisites = async () => {
      setIsLoading(true)
      try {
        const [rData, eData] = await Promise.all([rentalApi.getAll(), equipmentApi.getAll()])
        setRentals(rData)
        setEquipmentList(eData)
        if (!selectedRentalId && rData.length > 0) {
          // Find first ACTIVE rental if possible
          const activeRental = rData.find((r) => r.status === 'ACTIVE')
          setSelectedRentalId(activeRental ? activeRental.id : rData[0].id)
        }
      } catch (err: any) {
        setBackendError(err.message || 'Failed to load eligible rentals for dispatch.')
      } finally {
        setIsLoading(false)
      }
    }
    loadPrerequisites()
  }, [])

  const equipmentMap = useMemo(() => {
    const map = new Map<number, EquipmentResponse>()
    equipmentList.forEach((e) => map.set(e.id, e))
    return map
  }, [equipmentList])

  const selectedRental = useMemo(() => {
    return rentals.find((r) => r.id === selectedRentalId) || null
  }, [rentals, selectedRentalId])

  // Update default pickup location if selected equipment has a known yard
  useEffect(() => {
    if (selectedRental) {
      const eq = equipmentMap.get(selectedRental.equipmentId)
      if (eq?.location) {
        setFormData((prev) => ({ ...prev, pickupLocation: eq.location }))
      }
    }
  }, [selectedRental, equipmentMap])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setBackendError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedRentalId) {
      setBackendError('Please select a rental contract to dispatch.')
      return
    }

    if (!formData.pickupLocation.trim() || !formData.deliveryLocation.trim()) {
      setBackendError('Both pickup origin and delivery site destination are required.')
      return
    }

    setIsSubmitting(true)
    setBackendError(null)
    try {
      const payload = {
        rentalId: selectedRentalId,
        pickupLocation: formData.pickupLocation.trim(),
        deliveryLocation: formData.deliveryLocation.trim(),
        dispatchDate: formData.dispatchDate,
        estimatedArrival: formData.estimatedArrival
          ? `${formData.estimatedArrival}:00`
          : undefined,
        notes: formData.notes?.trim() || undefined,
      }

      const created = await dispatchApi.create(payload)
      navigate(`/dispatch/${created.id}`, { replace: true })
    } catch (err: any) {
      // Backend error returned cleanly
      setBackendError(
        err.message ||
          'Failed to schedule dispatch. Please ensure the rental is in ACTIVE state and owned by your contractor account.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <Loading message="Checking rental eligibility and carrier routes..." />
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between">
        <Link
          to="/dispatch"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <IoArrowBackOutline className="h-4 w-4" />
          <span>Back to Dispatches</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <IoCarSportOutline className="h-6 w-6 text-amber-500" />
            <span>Schedule Job-Site Heavy Haul Dispatch</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Dispatch leased construction machinery from equipment storage yards to active project construction zones.
          </p>
        </div>

        {/* Backend Rule Notice */}
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 flex items-start gap-2.5">
          <IoInformationCircleOutline className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
          <div>
            <strong>Backend Dispatch Validation Rule:</strong> Dispatches can only be created for rentals with status <code>ACTIVE</code>. If your rental is currently <code>REQUESTED</code> or <code>CONFIRMED</code>, an administrator must transition it to <code>ACTIVE</code> before transport dispatch can be initiated.
          </div>
        </div>

        {backendError && (
          <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs flex items-start gap-2.5 font-medium">
            <IoAlertCircleOutline className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{backendError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Step 1: Select Rental */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              1. Select Leased Equipment Contract ({rentals.length} available)
            </label>

            {rentals.length === 0 ? (
              <div className="p-4 rounded-xl border border-dashed border-slate-300 text-xs text-slate-500">
                No rentals available. Please book equipment before requesting dispatch.
              </div>
            ) : (
              <select
                value={selectedRentalId || ''}
                onChange={(e) => setSelectedRentalId(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                {rentals.map((r) => {
                  const eq = equipmentMap.get(r.equipmentId)
                  return (
                    <option key={r.id} value={r.id}>
                      {r.rentalNumber} — {eq?.name || `Eq #${r.equipmentId}`} [Status: {r.status}]
                    </option>
                  )
                })}
              </select>
            )}

            {selectedRental && (
              <div className="mt-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {equipmentMap.get(selectedRental.equipmentId)?.name || 'Machinery'}
                  </span>
                  <div className="text-[11px] text-slate-400">
                    Period: {selectedRental.startDate} &rarr; {selectedRental.endDate} ({selectedRental.durationDays}d)
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">Rental Status:</span>
                  <StatusBadge status={selectedRental.status} />
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Route Locations */}
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Pickup Location / Depot Bay"
              name="pickupLocation"
              required
              value={formData.pickupLocation}
              onChange={handleChange}
              placeholder="e.g. North Hub Yard, Gate 3"
              helperText="Origin location where carrier will pick up machine"
            />

            <Input
              label="Delivery Job Site Destination"
              name="deliveryLocation"
              required
              value={formData.deliveryLocation}
              onChange={handleChange}
              placeholder="e.g. Metro Expressway Sector 4, Gate 2"
              helperText="Exact site location coordinates or job gate"
            />
          </div>

          {/* Step 3: Date & Estimated Arrival */}
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Scheduled Dispatch Date"
              name="dispatchDate"
              type="date"
              required
              min={today}
              value={formData.dispatchDate}
              onChange={handleChange}
            />

            <Input
              label="Estimated Arrival (Optional)"
              name="estimatedArrival"
              type="datetime-local"
              value={formData.estimatedArrival}
              onChange={handleChange}
              helperText="Expected delivery time at destination site"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Hauling Instructions / Dispatch Notes
            </label>
            <textarea
              name="notes"
              rows={3}
              value={formData.notes}
              onChange={handleChange}
              placeholder="Escort vehicle requirements, site contact phone, gate clearance codes..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/dispatch')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              leftIcon={<IoCheckmarkCircleOutline className="h-4 w-4" />}
            >
              Confirm Dispatch Schedule
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default DispatchCreate
