import React, { useEffect, useState, useMemo } from 'react'
import { contractorApi } from '../../api/contractorApi'
import { rentalApi } from '../../api/rentalApi'
import { ContractorResponse, RentalResponse } from '../../types/api'
import Table, { Column } from '../../components/common/Table'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Modal from '../../components/common/Modal'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import StatusBadge from '../../components/common/StatusBadge'
import Pagination from '../../components/common/Pagination'
import {
  IoSearchOutline,
  IoPeopleOutline,
  IoEyeOutline,
  IoTrashOutline,
  IoDocumentTextOutline,
  IoMailOutline,
  IoCallOutline,
  IoBusinessOutline,
} from 'react-icons/io5'

export const ContractorsManagement: React.FC = () => {
  const [contractors, setContractors] = useState<ContractorResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  // Detail Modal State
  const [selectedContractor, setSelectedContractor] = useState<ContractorResponse | null>(null)
  const [contractorRentals, setContractorRentals] = useState<RentalResponse[]>([])
  const [isLoadingRentals, setIsLoadingRentals] = useState(false)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)

  // Delete State
  const [contractorToDelete, setContractorToDelete] = useState<ContractorResponse | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const fetchContractors = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await contractorApi.getAll()
      setContractors(data)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch registered contractors.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchContractors()
  }, [])

  // Filtered & Paginated contractors
  const filteredContractors = useMemo(() => {
    if (!searchQuery.trim()) return contractors
    const q = searchQuery.toLowerCase()
    return contractors.filter(
      (c) =>
        c.companyName?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q)
    )
  }, [contractors, searchQuery])

  const paginatedContractors = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredContractors.slice(start, start + pageSize)
  }, [filteredContractors, currentPage])

  const totalPages = Math.ceil(filteredContractors.length / pageSize)

  const handleViewContractor = async (contractor: ContractorResponse) => {
    setSelectedContractor(contractor)
    setIsDetailModalOpen(true)
    setIsLoadingRentals(true)
    try {
      const rentals = await rentalApi.getByContractor(contractor.id)
      setContractorRentals(rentals)
    } catch {
      setContractorRentals([])
    } finally {
      setIsLoadingRentals(false)
    }
  }

  const handleDeleteContractor = async () => {
    if (!contractorToDelete) return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await contractorApi.delete(contractorToDelete.id)
      setContractorToDelete(null)
      fetchContractors()
    } catch (err: any) {
      setDeleteError(err.message || 'Failed to delete contractor.')
    } finally {
      setIsDeleting(false)
    }
  }

  const columns: Column<ContractorResponse>[] = [
    {
      key: 'id',
      header: 'ID',
      className: 'w-16 font-mono text-slate-400',
    },
    {
      key: 'companyName',
      header: 'Company & Contact',
      render: (c) => (
        <div>
          <div className="font-bold text-slate-900 dark:text-slate-100">{c.companyName}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {c.firstName} {c.lastName}
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email / Phone',
      render: (c) => (
        <div className="text-xs">
          <div className="font-medium text-slate-800 dark:text-slate-200">{c.email}</div>
          <div className="text-slate-400">{c.phone || 'No phone recorded'}</div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (c) => <StatusBadge status={c.role} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (c) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleViewContractor(c)}
            leftIcon={<IoEyeOutline className="h-3.5 w-3.5" />}
          >
            Details
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setContractorToDelete(c)}
            className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
          >
            <IoTrashOutline className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  if (isLoading) {
    return <Loading message="Loading registered contractor accounts..." />
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <IoPeopleOutline className="h-7 w-7 text-amber-500" />
            <span>Contractor Partner Directory</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Review authorized contracting firms, lease history, and operational account details.
          </p>
        </div>
      </div>

      {error && <ErrorMessage title="Failed to load contractors" message={error} onRetry={fetchContractors} />}

      {/* Search & Filter Toolbar */}
      <div className="flex items-center justify-between gap-4">
        <div className="max-w-md w-full">
          <Input
            placeholder="Search by company, contact name, email, or phone..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
            leftIcon={<IoSearchOutline className="h-4 w-4" />}
          />
        </div>
        <div className="text-xs text-slate-400 font-medium">
          Total: <strong className="text-slate-700 dark:text-slate-200">{filteredContractors.length}</strong> accounts
        </div>
      </div>

      {/* Table */}
      <Table
        columns={columns}
        data={paginatedContractors}
        emptyMessage="No contractors matched your search criteria."
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredContractors.length}
        itemsPerPage={pageSize}
        onPageChange={setCurrentPage}
      />

      {/* Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={selectedContractor?.companyName || 'Contractor Profile'}
        description={`Registered contractor account #${selectedContractor?.id}`}
        maxWidth="lg"
      >
        {selectedContractor && (
          <div className="space-y-5 text-xs">
            <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Primary Contact</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                  {selectedContractor.firstName} {selectedContractor.lastName}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Assigned Role</span>
                <StatusBadge status={selectedContractor.role} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Work Email</span>
                <span className="text-slate-700 dark:text-slate-300 font-mono">{selectedContractor.email}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Direct Phone</span>
                <span className="text-slate-700 dark:text-slate-300">{selectedContractor.phone || 'N/A'}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Operational Address</span>
                <span className="text-slate-700 dark:text-slate-300">{selectedContractor.address || 'No physical address registered'}</span>
              </div>
            </div>

            {/* Rental History */}
            <div>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 mb-2">
                <IoDocumentTextOutline className="h-4 w-4 text-amber-500" />
                <span>Contractor Rental History ({contractorRentals.length})</span>
              </h4>

              {isLoadingRentals ? (
                <div className="py-6 text-center text-slate-400">Loading rental history...</div>
              ) : contractorRentals.length === 0 ? (
                <p className="text-slate-400 italic py-3">No rental bookings on record for this contractor.</p>
              ) : (
                <div className="max-h-48 overflow-y-auto space-y-2 scrollbar-thin">
                  {contractorRentals.map((r) => (
                    <div
                      key={r.id}
                      className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between text-[11px]"
                    >
                      <div>
                        <div className="font-bold text-slate-800 dark:text-slate-200">{r.rentalNumber}</div>
                        <div className="text-slate-400 text-[10px]">
                          {r.startDate} &rarr; {r.endDate} ({r.durationDays} days)
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          ₹{Number(r.totalAmount).toLocaleString('en-IN')}
                        </span>
                        <StatusBadge status={r.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button variant="secondary" size="sm" onClick={() => setIsDetailModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!contractorToDelete}
        onClose={() => setContractorToDelete(null)}
        title="Confirm Account Deletion"
        description="Are you sure you want to permanently remove this contractor account?"
      >
        <div className="space-y-4 text-xs">
          {deleteError && (
            <div className="p-3 rounded-lg bg-red-50 text-red-600 border border-red-200">
              {deleteError}
            </div>
          )}
          <p className="text-slate-600 dark:text-slate-400">
            This will invoke <code>DELETE /api/contractors/{contractorToDelete?.id}</code> on the backend.
            Contractor: <strong>{contractorToDelete?.companyName}</strong> ({contractorToDelete?.email}).
          </p>
          <div className="flex items-center justify-end gap-2 pt-3">
            <Button variant="secondary" size="sm" onClick={() => setContractorToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              onClick={handleDeleteContractor}
            >
              Delete Contractor
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default ContractorsManagement
