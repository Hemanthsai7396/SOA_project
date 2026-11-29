import React, { useEffect, useState, useMemo } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { equipmentApi } from '../../api/equipmentApi'
import { rentalApi } from '../../api/rentalApi'
import { EquipmentResponse } from '../../types/api'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import StatusBadge from '../../components/common/StatusBadge'
import {
  IoConstructOutline,
  IoArrowBackOutline,
  IoCalendarOutline,
  IoCashOutline,
  IoAlertCircleOutline,
  IoCheckmarkCircleOutline,
} from 'react-icons/io5'

export const RentalBooking: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, isAdmin } = useAuth()

  const preselectedEquipmentId = searchParams.get('equipmentId')

  const [availableEquipment, setAvailableEquipment] = useState<EquipmentResponse[]>([])
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<number | null>(
    preselectedEquipmentId ? Number(preselectedEquipmentId) : null
  )

  // Dates
  const today = new Date().toISOString().split('T')[0]
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
  const [startDate, setStartDate] = useState<string>(today)
  const [endDate, setEndDate] = useState<string>(tomorrow)

  const [contractorId, setContractorId] = useState<number | null>(
    user?.contractorId ?? null
  )

  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadEquipment = async () => {
      setIsLoading(true)
      try {
        const data = await equipmentApi.getAvailable()
        setAvailableEquipment(data)
        if (!selectedEquipmentId && data.length > 0) {
          setSelectedEquipmentId(data[0].id)
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load available equipment fleet.')
      } finally {
        setIsLoading(false)
      }
    }
    loadEquipment()
  }, [])

  const selectedEquipment = useMemo(() => {
    return availableEquipment.find((e) => e.id === selectedEquipmentId) || null
  }, [availableEquipment, selectedEquipmentId])

  // Calculation of duration & estimated total
  const calculation = useMemo(() => {
    if (!startDate || !endDate) return null
    const start = new Date(startDate)
    const end = new Date(endDate)
    if (end < start) return null

    // Inclusive days: 2026-10-01 to 2026-10-05 = 5 days
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    const dailyRate = selectedEquipment ? Number(selectedEquipment.dailyRate) : 0
    const estimatedTotal = diffDays * dailyRate

    return {
      durationDays: diffDays,
      dailyRate,
      estimatedTotal,
    }
  }, [startDate, endDate, selectedEquipment])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedEquipmentId) {
      setError('Please select an equipment unit to rent.')
      return
    }

    if (new Date(endDate) < new Date(startDate)) {
      setError('End date cannot be earlier than start date.')
      return
    }

    // Derive contractor ID from authenticated user (never fall back to a hardcoded value)
    const resolvedContractorId = isAdmin
      ? (contractorId !== null ? contractorId : null)
      : (user?.contractorId ?? null)

    if (resolvedContractorId === null) {
      setError('Your contractor account ID could not be determined. Please log in again.')
      return
    }

    setIsSubmitting(true)
    setError(null)
    try {
      const created = await rentalApi.create({
        contractorId: resolvedContractorId,
        equipmentId: selectedEquipmentId,
        startDate,
        endDate,
      })

      navigate(`/rentals/${created.id}`, { replace: true })
    } catch (err: any) {
      setError(
        err.message ||
          'Failed to book equipment rental. Please verify availability with backend service.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <Loading message="Loading available machinery and daily rates from fleet registry..." />
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between">
        <Link
          to="/rentals"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <IoArrowBackOutline className="h-4 w-4" />
          <span>Back to Rentals</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <IoCalendarOutline className="h-6 w-6 text-amber-500" />
            <span>Heavy Machinery Rental Booking</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Reserve verified construction equipment with server-side rate calculation and automated asset locking.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs flex items-start gap-2.5">
            <IoAlertCircleOutline className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Equipment Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              1. Select Heavy Machinery Unit ({availableEquipment.length} Available)
            </label>

            {availableEquipment.length === 0 ? (
              <div className="p-4 rounded-xl border border-dashed border-amber-300 bg-amber-50 dark:bg-amber-950/20 text-xs text-amber-700 dark:text-amber-400">
                No machinery currently has status AVAILABLE in the equipment registry.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto p-1 scrollbar-thin">
                {availableEquipment.map((eq) => {
                  const isSelected = eq.id === selectedEquipmentId
                  return (
                    <div
                      key={eq.id}
                      onClick={() => setSelectedEquipmentId(eq.id)}
                      className={`cursor-pointer rounded-xl border p-3.5 transition-all text-xs flex flex-col justify-between ${
                        isSelected
                          ? 'border-amber-500 bg-amber-500/10 shadow-sm ring-1 ring-amber-500'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="font-mono font-bold text-amber-500">
                            {eq.equipmentCode}
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">
                            ₹{Number(eq.dailyRate).toLocaleString('en-IN')}/day
                          </span>
                        </div>
                        <div className="font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                          {eq.name}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {eq.brand || 'Heavy Duty'} &bull; {eq.category}
                        </div>
                      </div>

                      <div className="mt-2 text-[10px] text-slate-500 flex items-center justify-between">
                        <span>Yard: {eq.location}</span>
                        {isSelected && (
                          <span className="font-bold text-amber-600 dark:text-amber-400">
                            &check; Selected
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Admin contractor selector */}
          {isAdmin && (
            <div>
              <Input
                label="Contractor Account ID"
                type="number"
                required
                value={contractorId ?? ''}
                onChange={(e) => setContractorId(e.target.value ? Number(e.target.value) : null)}
                helperText="Admin override: Specify contractor ID to book on their behalf"
              />
            </div>
          )}

          {/* Step 2: Date Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              2. Rental Operational Period
            </label>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Start Date"
                type="date"
                required
                min={today}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <Input
                label="End Date (Inclusive)"
                type="date"
                required
                min={startDate || today}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {/* Step 3: Financial Estimate & Review */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <IoCashOutline className="h-4 w-4 text-emerald-500" />
              <span>Rental Billing Summary (Client Preview)</span>
            </h3>

            {calculation ? (
              <div className="grid sm:grid-cols-3 gap-4 pt-1 text-xs">
                <div>
                  <span className="text-slate-400">Base Daily Rate:</span>
                  <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                    ₹{calculation.dailyRate.toLocaleString('en-IN')} / day
                  </div>
                </div>

                <div>
                  <span className="text-slate-400">Operating Duration:</span>
                  <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {calculation.durationDays} Days (Inclusive)
                  </div>
                </div>

                <div>
                  <span className="text-slate-400">Estimated Total Commitment:</span>
                  <div className="text-xl font-black text-amber-500">
                    ₹{calculation.estimatedTotal.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-red-500">Invalid operational dates. End date must be on or after start date.</p>
            )}

            <p className="text-[11px] text-slate-400 italic pt-1 border-t border-slate-200 dark:border-slate-800">
              * Note: The Spring Boot Rental Service backend remains the authoritative source for final pricing calculation and booking locks.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/rentals')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={!selectedEquipmentId || !calculation}
              isLoading={isSubmitting}
              leftIcon={<IoCheckmarkCircleOutline className="h-4 w-4" />}
            >
              Confirm & Book Rental
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RentalBooking
