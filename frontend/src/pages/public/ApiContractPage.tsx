import React from 'react'
import { Link } from 'react-router-dom'
import {
  IoConstructOutline,
  IoArrowBackOutline,
  IoCheckmarkCircleOutline,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5'

export const ApiContractPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in text-slate-800 dark:text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <IoConstructOutline className="h-6 w-6 text-amber-500" />
            <span>Backend REST API Contract & Gateway Specification</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Exact API specification of Spring Boot microservices discovered via Spring Cloud Gateway.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          <IoArrowBackOutline className="h-4 w-4" />
          <span>Home</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-8 text-xs leading-relaxed">
        {/* Gateway Architecture */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-amber-500 uppercase tracking-wider">
            1. API Gateway Routing Rules
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            All frontend HTTP requests communicate strictly through the Spring Cloud API Gateway:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-200 dark:border-slate-800 text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="p-2.5 border border-slate-200 dark:border-slate-800 font-bold">Route Path</th>
                  <th className="p-2.5 border border-slate-200 dark:border-slate-800 font-bold">Target Microservice</th>
                  <th className="p-2.5 border border-slate-200 dark:border-slate-800 font-bold">Authorization Requirement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[11px]">
                <tr>
                  <td className="p-2.5">/api/contractors/register</td>
                  <td className="p-2.5">contractor-service</td>
                  <td className="p-2.5 text-emerald-500">Public (permitAll)</td>
                </tr>
                <tr>
                  <td className="p-2.5">/api/contractors/login</td>
                  <td className="p-2.5">contractor-service</td>
                  <td className="p-2.5 text-emerald-500">Public (permitAll)</td>
                </tr>
                <tr>
                  <td className="p-2.5">/api/contractors/**</td>
                  <td className="p-2.5">contractor-service</td>
                  <td className="p-2.5 text-amber-500">ROLE_ADMIN or Owner</td>
                </tr>
                <tr>
                  <td className="p-2.5">GET /api/equipment/**</td>
                  <td className="p-2.5">equipment-service</td>
                  <td className="p-2.5 text-sky-500">Authenticated (CONTRACTOR / ADMIN)</td>
                </tr>
                <tr>
                  <td className="p-2.5">POST/PUT/PATCH/DELETE /api/equipment/**</td>
                  <td className="p-2.5">equipment-service</td>
                  <td className="p-2.5 text-red-500">ROLE_ADMIN</td>
                </tr>
                <tr>
                  <td className="p-2.5">POST /api/rentals</td>
                  <td className="p-2.5">rental-service</td>
                  <td className="p-2.5 text-sky-500">Authenticated Contractor or ADMIN</td>
                </tr>
                <tr>
                  <td className="p-2.5">PUT /api/rentals/*/status</td>
                  <td className="p-2.5">rental-service</td>
                  <td className="p-2.5 text-red-500">ROLE_ADMIN</td>
                </tr>
                <tr>
                  <td className="p-2.5">POST /api/dispatch</td>
                  <td className="p-2.5">dispatch-service</td>
                  <td className="p-2.5 text-sky-500">Authenticated Rental Owner or ADMIN</td>
                </tr>
                <tr>
                  <td className="p-2.5">PUT /api/dispatch/*/status</td>
                  <td className="p-2.5">dispatch-service</td>
                  <td className="p-2.5 text-red-500">ROLE_ADMIN</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* State Machine Rules */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-amber-500 uppercase tracking-wider">
            2. Backend Enforced State Machines
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/20 space-y-2">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">Rental State Transitions</h3>
              <ul className="space-y-1 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                <li>&bull; REQUESTED &rarr; CONFIRMED, CANCELLED</li>
                <li>&bull; CONFIRMED &rarr; ACTIVE, CANCELLED</li>
                <li>&bull; ACTIVE &rarr; COMPLETED</li>
                <li>&bull; COMPLETED &rarr; (Terminal)</li>
              </ul>
              <p className="text-[10px] text-slate-400">
                Transition to COMPLETED or CANCELLED releases equipment to AVAILABLE automatically.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/20 space-y-2">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">Dispatch State Transitions</h3>
              <ul className="space-y-1 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                <li>&bull; CREATED &rarr; ASSIGNED, CANCELLED</li>
                <li>&bull; ASSIGNED &rarr; IN_TRANSIT, CANCELLED</li>
                <li>&bull; IN_TRANSIT &rarr; DELIVERED</li>
                <li>&bull; DELIVERED &rarr; (Terminal)</li>
              </ul>
              <p className="text-[10px] text-slate-400">
                Transition to IN_TRANSIT marks machine DISPATCHED; DELIVERED returns machine to RENTED.
              </p>
            </div>
          </div>
        </section>

        {/* Unsupported Features Disclosure */}
        <section className="space-y-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
            <IoShieldCheckmarkOutline className="h-4 w-4 text-emerald-500" />
            <span>Honest Backend Feature Status (Section 42 & 58 Compliance)</span>
          </h2>
          <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-400 text-xs">
            <li><strong>Live GPS Telemetry:</strong> Hardware streaming is not integrated in current backend. Showing scheduled route between depots.</li>
            <li><strong>Maintenance Service:</strong> Equipment has MAINTENANCE status, but no standalone /api/maintenance microservice exists.</li>
            <li><strong>Payment Processing:</strong> Total fees calculated by Rental Service, but no payment gateway is implemented in backend.</li>
            <li><strong>Self-service Password Reset:</strong> No email token service; password updates handled via admin contractor edit endpoint.</li>
          </ul>
        </section>
      </div>
    </div>
  )
}

export default ApiContractPage
