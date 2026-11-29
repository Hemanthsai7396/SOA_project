import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiPlus, FiSearch, FiFilter, FiBox, FiAlertCircle } from 'react-icons/fi'
import { Table } from '../components/Table'
import { StatusBadge } from '../components/StatusBadge'
import { equipmentService } from '../services/equipmentService'
import { useQuery } from 'react-query'
import { formatDate, formatCurrency } from '../utils'
import { EquipmentResponse } from '../types/api'

export function Equipment() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery(
    ['equipment', page, search],
    () => equipmentService.getAllEquipment({ page, size: 10 }),
    { keepPreviousData: true }
  )

  const filteredData = (data?.content || []).filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.equipmentCode.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase())
  )

  const columns = [
    {
      key: 'name',
      header: 'Equipment',
      render: (e: EquipmentResponse) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
            <FiBox className="h-4 w-4 text-slate-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-text">{e.name}</p>
            <p className="text-xs text-text-muted">{e.equipmentCode}</p>
          </div>
        </div>
      ),
    },
    { key: 'category', header: 'Category' },
    { key: 'location', header: 'Location' },
    { key: 'status', header: 'Status', render: (e: EquipmentResponse) => <StatusBadge status={e.status} /> },
    { key: 'dailyRate', header: 'Daily Rate', render: (e: EquipmentResponse) => formatCurrency(e.dailyRate) },
    { key: 'createdAt', header: 'Created', render: (e: EquipmentResponse) => formatDate(e.createdAt) },
    {
      key: 'actions',
      header: 'Actions',
      render: (e: EquipmentResponse) => (
        <Link
          to={`/equipment/${e.id}`}
          className="text-sm font-medium text-primary hover:text-primary/80"
        >
          View
        </Link>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Equipment</h1>
          <p className="page-subtitle">Manage equipment inventory and availability</p>
        </div>
        <button className="btn btn-primary gap-2">
          <FiPlus className="h-4 w-4" />
          Add Equipment
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search equipment..."
            className="input pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="btn btn-secondary gap-2">
          <FiFilter className="h-4 w-4" />
          Filters
        </button>
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="h-12 animate-pulse rounded bg-slate-100"></div>
        </div>
      ) : filteredData.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4">
            <FiAlertCircle className="h-6 w-6 text-slate-400" />
          </div>
          <p className="text-text-muted">No equipment found</p>
        </div>
      ) : (
        <Table
          columns={columns}
          data={filteredData}
          onRowClick={(e) => {}}
          emptyMessage="No equipment found"
        />
      )}
    </div>
  )
}