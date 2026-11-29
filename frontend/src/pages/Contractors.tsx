import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiPlus, FiSearch, FiFilter, FiUserPlus } from 'react-icons/fi'
import { Table } from '../components/Table'
import { StatusBadge } from '../components/StatusBadge'
import { contractorService } from '../services/contractorService'
import { useQuery } from 'react-query'
import { formatDate, getFullName } from '../utils'
import { ContractorResponse } from '../types/api'

export function Contractors() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery(
    ['contractors', page, search],
    () => contractorService.getAllContractors({ page, size: 10 }),
    { keepPreviousData: true }
  )

  const filteredData = (data?.content || []).filter(
    (c) =>
      getFullName(c.firstName, c.lastName).toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  )

  const columns = [
    {
      key: 'name',
      header: 'Contractor',
      render: (c: ContractorResponse) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {getFullName(c.firstName, c.lastName).charAt(0)}
          </div>
          <div>
            <p className="text-sm font-medium text-text">{getFullName(c.firstName, c.lastName)}</p>
            <p className="text-xs text-text-muted">{c.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'companyName', header: 'Company' },
    { key: 'phone', header: 'Phone' },
    { key: 'role', header: 'Role', render: (c: ContractorResponse) => <StatusBadge status={c.role} /> },
    { key: 'createdAt', header: 'Created', render: (c: ContractorResponse) => formatDate(c.createdAt) },
    {
      key: 'actions',
      header: 'Actions',
      render: (c: ContractorResponse) => (
        <Link
          to={`/contractors/${c.id}`}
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
          <h1 className="page-title">Contractors</h1>
          <p className="page-subtitle">Manage contractor accounts and registrations</p>
        </div>
        <button className="btn btn-primary gap-2">
          <FiUserPlus className="h-4 w-4" />
          Add Contractor
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search contractors..."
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

      <Table
        columns={columns}
        data={filteredData}
        onRowClick={(c) => {}}
        emptyMessage="No contractors found"
        loading={isLoading}
      />
    </div>
  )
}