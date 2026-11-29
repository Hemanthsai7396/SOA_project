import React, { useEffect, useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { equipmentApi } from '../../api/equipmentApi'
import { EquipmentResponse, EquipmentStatus, EQUIPMENT_CATEGORIES } from '../../types/api'
import Table, { Column } from '../../components/common/Table'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import StatusBadge from '../../components/common/StatusBadge'
import Pagination from '../../components/common/Pagination'
import {
  IoConstructOutline,
  IoSearchOutline,
  IoFilterOutline,
  IoAddCircleOutline,
  IoEyeOutline,
  IoLocationOutline,
  IoGridOutline,
  IoListOutline,
} from 'react-icons/io5'

export const EquipmentList: React.FC = () => {
  const { isAdmin } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const [equipmentList, setEquipmentList] = useState<EquipmentResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [selectedStatus, setSelectedStatus] = useState<string>(
    searchParams.get('status') || 'ALL'
  )
  const [sortBy, setSortBy] = useState<'name' | 'dailyRate-asc' | 'dailyRate-desc'>('name')
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards')

  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 8

  const fetchEquipment = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await equipmentApi.getAll()
      setEquipmentList(data)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch equipment catalog.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchEquipment()
  }, [])

  // Sync URL search param if changed
  useEffect(() => {
    const statusParam = searchParams.get('status')
    if (statusParam) {
      setSelectedStatus(statusParam)
    }
  }, [searchParams])

  // Filtered & Sorted Equipment
  const processedEquipment = useMemo(() => {
    let result = [...equipmentList]

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (eq) =>
          eq.name?.toLowerCase().includes(q) ||
          eq.equipmentCode?.toLowerCase().includes(q) ||
          eq.brand?.toLowerCase().includes(q) ||
          eq.model?.toLowerCase().includes(q) ||
          eq.location?.toLowerCase().includes(q)
      )
    }

    // Category filter
    if (selectedCategory !== 'ALL') {
      result = result.filter((eq) => eq.category === selectedCategory)
    }

    // Status filter
    if (selectedStatus !== 'ALL') {
      result = result.filter((eq) => eq.status === selectedStatus)
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'dailyRate-asc') return Number(a.dailyRate) - Number(b.dailyRate)
      if (sortBy === 'dailyRate-desc') return Number(b.dailyRate) - Number(a.dailyRate)
      return (a.name || '').localeCompare(b.name || '')
    })

    return result
  }, [equipmentList, searchQuery, selectedCategory, selectedStatus, sortBy])

  const paginatedEquipment = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return processedEquipment.slice(start, start + pageSize)
  }, [processedEquipment, currentPage])

  const totalPages = Math.ceil(processedEquipment.length / pageSize)

  const columns: Column<EquipmentResponse>[] = [
    {
      key: 'equipmentCode',
      header: 'Code',
      className: 'w-28 font-mono font-bold text-amber-500',
    },
    {
      key: 'name',
      header: 'Equipment Name & Brand',
      render: (eq) => (
        <div>
          <div className="font-bold text-slate-900 dark:text-slate-100">{eq.name}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {eq.brand || 'Unspecified'} &bull; {eq.model || 'Standard'} &bull; Category: {eq.category}
          </div>
        </div>
      ),
    },
    {
      key: 'dailyRate',
      header: 'Daily Rate',
      render: (eq) => (
        <span className="font-bold text-slate-900 dark:text-slate-100">
          ₹{Number(eq.dailyRate).toLocaleString('en-IN')}/day
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (eq) => <StatusBadge status={eq.status} />,
    },
    {
      key: 'location',
      header: 'Yard Location',
      render: (eq) => (
        <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
          <IoLocationOutline className="h-3.5 w-3.5 text-slate-400" />
          <span>{eq.location}</span>
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (eq) => (
        <Link
          to={`/equipment/${eq.id}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <IoEyeOutline className="h-3.5 w-3.5" />
          <span>View</span>
        </Link>
      ),
    },
  ]

  if (isLoading) {
    return <Loading message="Loading equipment inventory and status from Equipment Service..." />
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <IoConstructOutline className="h-7 w-7 text-amber-500" />
            <span>Heavy Machinery & Equipment Catalog</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Browse real-time fleet availability across excavators, cranes, loaders, and compaction units.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              to="/equipment/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-sm transition-all"
            >
              <IoAddCircleOutline className="h-4 w-4" />
              <span>Add New Equipment</span>
            </Link>
          )}

          <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-800 p-1 bg-white dark:bg-slate-900">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg text-xs font-medium transition-colors ${
                viewMode === 'cards'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Card Grid View"
            >
              <IoGridOutline className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-medium transition-colors ${
                viewMode === 'table'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Table View"
            >
              <IoListOutline className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {error && <ErrorMessage title="Equipment Service Error" message={error} onRetry={fetchEquipment} />}

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-4">
          <Input
            placeholder="Search code, machine name, brand..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
            leftIcon={<IoSearchOutline className="h-4 w-4" />}
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="ALL">All Categories</option>
            {EQUIPMENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">AVAILABLE (Ready)</option>
            <option value="RENTED">RENTED (Under Lease)</option>
            <option value="DISPATCHED">DISPATCHED (In Transit/Site)</option>
            <option value="MAINTENANCE">MAINTENANCE</option>
            <option value="UNAVAILABLE">UNAVAILABLE</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="name">Sort by Name</option>
            <option value="dailyRate-asc">Rate: Low to High</option>
            <option value="dailyRate-desc">Rate: High to Low</option>
          </select>
        </div>
      </div>

      {/* Content Rendering: Card Grid vs Table */}
      {viewMode === 'cards' ? (
        processedEquipment.length === 0 ? (
          <div className="text-center py-16 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
            No equipment units matched your filter criteria.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {paginatedEquipment.map((eq) => (
              <div
                key={eq.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="font-mono text-xs font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">
                      {eq.equipmentCode}
                    </span>
                    <StatusBadge status={eq.status} />
                  </div>

                  <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm line-clamp-1 mb-1">
                    {eq.name}
                  </h3>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">
                    {eq.brand || 'Heavy Duty'} &bull; {eq.model || 'Standard'} &bull; {eq.category}
                  </div>

                  {eq.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                      {eq.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Daily Lease Rate:</span>
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      ₹{Number(eq.dailyRate).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    <IoLocationOutline className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{eq.location}</span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      to={`/equipment/${eq.id}`}
                      className="flex-1 text-center py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      Specifications
                    </Link>
                    {eq.status === 'AVAILABLE' && (
                      <Link
                        to={`/rentals/new?equipmentId=${eq.id}`}
                        className="py-2 px-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-colors"
                        title="Book This Machine"
                      >
                        Book
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <Table columns={columns} data={paginatedEquipment} emptyMessage="No machinery found." />
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={processedEquipment.length}
        itemsPerPage={pageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  )
}

export default EquipmentList
