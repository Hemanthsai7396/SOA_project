import React, { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { equipmentApi } from '../../api/equipmentApi'
import { EquipmentResponse } from '../../types/api'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import StatusBadge from '../../components/common/StatusBadge'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import {
  IoBuildOutline,
  IoConstructOutline,
  IoInformationCircleOutline,
  IoCheckmarkCircleOutline,
  IoLocationOutline,
  IoAlertCircleOutline,
} from 'react-icons/io5'

export const MaintenancePage: React.FC = () => {
  const { isAdmin } = useAuth()
  const [equipmentList, setEquipmentList] = useState<EquipmentResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Status Modal
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentResponse | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)
  const [updateError, setUpdateError] = useState<string | null>(null)

  const fetchEquipment = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await equipmentApi.getAll()
      setEquipmentList(data)
    } catch (err: any) {
      setError(err.message || 'Failed to query equipment status records.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchEquipment()
  }, [])

  // Machinery currently flagged in MAINTENANCE status
  const maintenanceUnits = useMemo(() => {
    return equipmentList.filter((e) => e.status === 'MAINTENANCE')
  }, [equipmentList])

  const handleReleaseFromMaintenance = async (eq: EquipmentResponse) => {
    setIsUpdating(true)
    setUpdateError(null)
    try {
      await equipmentApi.updateStatus(eq.id, 'AVAILABLE')
      fetchEquipment()
    } catch (err: any) {
      setUpdateError(err.message || 'Failed to update equipment status.')
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return <Loading message="Querying fleet status from Equipment Service..." />
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <IoBuildOutline className="h-7 w-7 text-purple-500" />
            <span>Fleet Maintenance & Service Operations</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track machinery scheduled for shop inspection, hydraulic maintenance, or certified overhaul.
          </p>
        </div>

        <Link
          to="/equipment"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <IoConstructOutline className="h-4 w-4" />
          <span>Fleet Catalog</span>
        </Link>
      </div>

      {/* Backend Architecture Scope Disclosure (Section 23 requirement) */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 space-y-2">
        <div className="flex items-center gap-2 font-bold text-amber-700 dark:text-amber-400">
          <IoInformationCircleOutline className="h-4 w-4 shrink-0 text-amber-500" />
          <span>Backend Architecture Notice — Maintenance Service API Scope</span>
        </div>
        <p className="leading-relaxed">
          The current Spring Boot microservices backend implements fleet maintenance classification via the <code>MAINTENANCE</code> status on the <code>Equipment</code> entity (updated through <code>PATCH /api/equipment/:id/status</code>). A dedicated standalone work-order/parts microservice (e.g. <code>maintenance-service</code>) is not deployed in the current backend.
        </p>
        <p className="text-[11px] text-amber-700/80 dark:text-amber-300/80">
          This hub displays real inventory units currently under <code>MAINTENANCE</code> hold in the Equipment Service.
        </p>
      </div>

      {error && <ErrorMessage title="Equipment Query Error" message={error} onRetry={fetchEquipment} />}
      {updateError && <ErrorMessage title="Status Update Error" message={updateError} />}

      {/* Units Currently in Maintenance */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Machinery Under Maintenance ({maintenanceUnits.length} Units)
          </h3>
        </div>

        {maintenanceUnits.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center text-xs text-slate-400">
            <IoCheckmarkCircleOutline className="h-10 w-10 text-emerald-500 mx-auto mb-2 opacity-80" />
            <p className="font-semibold text-slate-700 dark:text-slate-200 text-sm">All Machinery Operational</p>
            <p className="mt-1">No equipment assets are currently flagged with status MAINTENANCE in the equipment database.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {maintenanceUnits.map((eq) => (
              <div
                key={eq.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">
                      {eq.equipmentCode}
                    </span>
                    <StatusBadge status={eq.status} />
                  </div>

                  <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{eq.name}</h4>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {eq.brand || 'Heavy Duty'} &bull; {eq.category}
                  </div>

                  <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <IoLocationOutline className="h-3.5 w-3.5 text-slate-400" />
                      <span>Yard: <strong>{eq.location}</strong></span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Daily rate value on hold: ₹{Number(eq.dailyRate).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <Link
                    to={`/equipment/${eq.id}`}
                    className="flex-1 text-center py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    View Specs
                  </Link>

                  {isAdmin && (
                    <Button
                      variant="primary"
                      size="sm"
                      isLoading={isUpdating}
                      onClick={() => handleReleaseFromMaintenance(eq)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white"
                    >
                      Release to Available
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MaintenancePage
