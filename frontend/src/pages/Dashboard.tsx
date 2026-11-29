import React from 'react'
import { FiUsers, FiBox, FiTruck, FiFileText, FiDollarSign, FiCheckCircle, FiClock, FiAlertCircle } from 'react-icons/fi'
import { StatCard } from '../components/StatCard'
import { useQuery } from 'react-query'
import { contractorService } from '../services/contractorService'
import { equipmentService } from '../services/equipmentService'
import { rentalService } from '../services/rentalService'
import { dispatchService } from '../services/dispatchService'

export function Dashboard() {
  const { data: contractorsResponse } = useQuery('contractors', () => contractorService.getAllContractors({ page: 0, size: 5 }))
  const { data: equipmentResponse } = useQuery('equipment', () => equipmentService.getAllEquipment({ page: 0, size: 5 }))
  const { data: rentalsResponse } = useQuery('rentals', () => rentalService.getRentals({ page: 0, size: 5 }))
  const { data: dispatchesResponse } = useQuery('dispatches', () => dispatchService.getDispatches({ page: 0, size: 5 }))

  const stats = [
    {
      title: 'Total Contractors',
      value: contractorsResponse?.totalElements ?? 0,
      icon: FiUsers,
      iconBg: 'bg-primary/10',
      iconColor: 'text-primary',
      change: 12,
      changeLabel: 'vs last month',
    },
    {
      title: 'Available Equipment',
      value: equipmentResponse?.content.filter((e) => e.status === 'AVAILABLE').length ?? 0,
      icon: FiBox,
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      change: 5,
      changeLabel: 'vs last week',
    },
    {
      title: 'Active Rentals',
      value: rentalsResponse?.content.filter((r) => r.status === 'ACTIVE').length ?? 0,
      icon: FiTruck,
      iconBg: 'bg-sky-100',
      iconColor: 'text-sky-600',
      change: -3,
      changeLabel: 'vs last week',
    },
    {
      title: 'Dispatched Items',
      value: dispatchesResponse?.totalElements ?? 0,
      icon: FiFileText,
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      change: 8,
      changeLabel: 'vs last week',
    },
  ]

  const recentItems = [
    {
      title: 'New Contractors',
      items: contractorsResponse?.content || [],
      action: 'Added',
      color: 'bg-blue-50',
      icon: FiUsers,
    },
    {
      title: 'Equipment',
      items: equipmentResponse?.content || [],
      action: 'Updated',
      color: 'bg-green-50',
      icon: FiBox,
    },
    {
      title: 'Rental Requests',
      items: rentalsResponse?.content || [],
      action: 'Processed',
      color: 'bg-purple-50',
      icon: FiTruck,
    },
    {
      title: 'Dispatch Updates',
      items: dispatchesResponse?.content || [],
      action: 'Dispatched',
      color: 'bg-orange-50',
      icon: FiFileText,
    },
  ]

  return (
    <div className="space-y-6">
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">Overview of your asset management system</p>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {recentItems.map((section, i) => (
          <div key={i} className="card">
            <h3 className="mb-4 text-lg font-semibold text-text">{section.title}</h3>
            <div className="space-y-3">
              {section.items.slice(0, 5).map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${section.color}`}>
                    <section.icon className="h-4 w-4 text-slate-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-text">{item.name || item.equipmentCode || item.equipmentId}</p>
                    <p className="text-xs text-text-muted">{item.status}</p>
                  </div>
                  <span className="text-xs text-slate-400">{section.action}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}