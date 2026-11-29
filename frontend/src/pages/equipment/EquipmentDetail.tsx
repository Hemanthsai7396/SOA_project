import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { equipmentApi } from '../../api/equipmentApi'
import { EquipmentResponse, EquipmentStatus } from '../../types/api'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import StatusBadge from '../../components/common/StatusBadge'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import {
  IoConstructOutline,
  IoArrowBackOutline,
  IoLocationOutline,
  IoCalendarOutline,
  IoBuildOutline,
  IoTrashOutline,
  IoCheckmarkCircleOutline,
  IoCreateOutline,
} from 'react-icons/io5'

export const EquipmentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()

  const [equipment, setEquipment] = useState<EquipmentResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Status Change Modal State (Admin only)
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)
  const [targetStatus, setTargetStatus] = useState<EquipmentStatus>('AVAILABLE')
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [statusUpdateError, setStatusUpdateError] = useState<string | null>(null)

  // Delete State (Admin only)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchEquipmentDetail = async () => {
    if (!id) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await equipmentApi.getById(Number(id))
      setEquipment(data)
      setTargetStatus(data.status)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch equipment details.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchEquipmentDetail()
  }, [id])

  const handleUpdateStatus = async () => {
    if (!equipment) return
    setIsUpdatingStatus(true)
    setStatusUpdateError(null)
    try {
      const updated = await equipmentApi.updateStatus(equipment.id, targetStatus)
      setEquipment(updated)
      setIsStatusModalOpen(false)
    } catch (err: any) {
      setStatusUpdateError(err.message || 'Status transition failed.')
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const handleDelete = async () => {
    if (!equipment) return
    setIsDeleting(true)
    try {
      await equipmentApi.delete(equipment.id)
      navigate('/equipment', { replace: true })
    } catch (err: any) {
      setError(err.message || 'Failed to delete equipment.')
      setIsDeleteModalOpen(false)
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return <Loading message="Loading machinery specifications from Equipment Service..." />
  }

  if (error || !equipment) {
    return (
      <div className="space-y-4">
        <Link to="/equipment" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800">
          <IoArrowBackOutline className="h-4 w-4" />
          <span>Back to Equipment Catalog</span>
        </Link>
        <ErrorMessage
          title="Equipment Not Found"
          message={error || 'Equipment record does not exist or has been decommissioned.'}
          onRetry={fetchEquipmentDetail}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/equipment"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <IoArrowBackOutline className="h-4 w-4" />
          <span>Back to Fleet Catalog</span>
        </Link>

        {/* Admin Management Actions */}
        {isAdmin && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsStatusModalOpen(true)}
              leftIcon={<IoCreateOutline className="h-4 w-4" />}
            >
              Update Status
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setTargetStatus('MAINTENANCE')
                setIsStatusModalOpen(true)
              }}
              leftIcon={<IoBuildOutline className="h-4 w-4 text-purple-400" />}
            >
              Schedule Maintenance
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsDeleteModalOpen(true)}
              className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              <IoTrashOutline className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Main Asset Header Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="font-mono text-xs font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-lg">
                {equipment.equipmentCode}
              </span>
              <StatusBadge status={equipment.status} />
              <span className="text-xs text-slate-400">&bull; Category: {equipment.category}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {equipment.name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Manufacturer: <strong>{equipment.brand || 'Unspecified'}</strong> &bull; Model:{' '}
              <strong>{equipment.model || 'Standard'}</strong>
            </p>
          </div>

          <div className="flex flex-col sm:items-end">
            <span className="text-xs text-slate-400 font-medium">Daily Rental Rate</span>
            <div className="text-3xl font-black text-slate-900 dark:text-white mt-0.5">
              ₹{Number(equipment.dailyRate).toLocaleString('en-IN')}
              <span className="text-xs font-normal text-slate-400">/day</span>
            </div>

            {equipment.status === 'AVAILABLE' && (
              <div className="mt-3">
                <Link
                  to={`/rentals/new?equipmentId=${equipment.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20 transition-all"
                >
                  <IoCheckmarkCircleOutline className="h-4 w-4" />
                  <span>Reserve Machine Now</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Technical Specifications Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 space-y-1">
            <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
              Assigned Regional Yard
            </span>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <IoLocationOutline className="h-4 w-4 text-amber-500" />
              <span>{equipment.location}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 space-y-1">
            <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
              Classification & Brand
            </span>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {equipment.brand || 'Heavy Industry'} ({equipment.category})
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 space-y-1">
            <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
              Inventory Record Dates
            </span>
            <div className="text-xs text-slate-700 dark:text-slate-300">
              Created: {equipment.createdAt ? new Date(equipment.createdAt).toLocaleDateString() : 'N/A'}<br/>
              Updated: {equipment.updatedAt ? new Date(equipment.updatedAt).toLocaleDateString() : 'N/A'}
            </div>
          </div>
        </div>

        {/* Operational Description */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Machinery Description & Scope
          </h3>
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/40 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {equipment.description ||
              'Standard heavy duty construction equipment maintained in accordance with factory specifications. Inspect prior to taking delivery at logistics dispatch hub.'}
          </div>
        </div>
      </div>

      {/* Admin Status Update Modal */}
      {isAdmin && (
        <Modal
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          title="Update Machinery Status"
          description={`Update operational status for ${equipment.name} (${equipment.equipmentCode})`}
        >
          <div className="space-y-4 text-xs">
            {statusUpdateError && (
              <div className="p-3 rounded-lg bg-red-50 text-red-600 border border-red-200">
                {statusUpdateError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Target Status:
              </label>
              <select
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value as EquipmentStatus)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                <option value="AVAILABLE">AVAILABLE (Available for rent)</option>
                <option value="RENTED">RENTED (Under contract)</option>
                <option value="DISPATCHED">DISPATCHED (In transit/on site)</option>
                <option value="MAINTENANCE">MAINTENANCE (Workshop inspection)</option>
                <option value="UNAVAILABLE">UNAVAILABLE (Out of service)</option>
              </select>
              <p className="mt-1 text-[11px] text-slate-400">
                This triggers <code>PATCH /api/equipment/{equipment.id}/status</code> on Equipment Service.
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
                Save Status Change
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Admin Delete Confirmation Modal */}
      {isAdmin && (
        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          title="Confirm Decommission"
          description={`Permanently remove ${equipment.name} from active equipment registry?`}
        >
          <div className="space-y-4 text-xs">
            <p className="text-slate-600 dark:text-slate-400">
              This action calls <code>DELETE /api/equipment/{equipment.id}</code>. Equipment under active rentals should not be deleted.
            </p>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button variant="secondary" size="sm" onClick={() => setIsDeleteModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" isLoading={isDeleting} onClick={handleDelete}>
                Delete Machinery
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default EquipmentDetail
