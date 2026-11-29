import React from 'react'
import { Link } from 'react-router-dom'
import {
  IoConstructOutline,
  IoNavigateOutline,
  IoSpeedometerOutline,
  IoShieldCheckmarkOutline,
  IoArrowForwardOutline,
  IoHammerOutline,
  IoCarSportOutline,
  IoLayersOutline,
  IoCheckmarkCircle,
} from 'react-icons/io5'

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <IoConstructOutline className="h-6 w-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black tracking-tight text-white leading-none">
                BuildAsset
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber-500">
                Logistics & Fleet SOA
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-400">
            <a href="#services" className="hover:text-white transition-colors">Solutions</a>
            <a href="#workflow" className="hover:text-white transition-colors">How It Works</a>
            <a href="#metrics" className="hover:text-white transition-colors">Architecture</a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/25 transition-all"
            >
              <span>Get Started</span>
              <IoArrowForwardOutline className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-28 px-6 border-b border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-400">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
              <span>Next-Gen Construction Logistics</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
              On-Demand Heavy Machinery Rental &{' '}
              <span className="text-amber-500">Asset Dispatch</span> System
            </h1>

            <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl">
              Powering general contractors and infrastructure developers with verified equipment inventory,
              instant rental booking, verified dispatch tracking, and automated service coordination.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-bold text-slate-950 hover:bg-amber-400 shadow-xl shadow-amber-500/20 transition-all"
              >
                <span>Register Contractor Account</span>
                <IoArrowForwardOutline className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-6 py-3.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors"
              >
                <span>Enter Portal</span>
              </Link>
            </div>

            <div className="pt-6 grid grid-cols-3 gap-6 border-t border-slate-800/80 text-left">
              <div>
                <div className="text-2xl font-black text-white">4</div>
                <div className="text-xs text-slate-400">Core Microservices</div>
              </div>
              <div>
                <div className="text-2xl font-black text-amber-500">100%</div>
                <div className="text-xs text-slate-400">Stateless JWT Auth</div>
              </div>
              <div>
                <div className="text-2xl font-black text-emerald-400">Zero</div>
                <div className="text-xs text-slate-400">Local Dependencies</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-6 shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                  <div className="h-3 w-3 rounded-full bg-amber-500" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500" />
                </div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  DISPATCH-LIVE-FEED
                </span>
              </div>

              <div className="space-y-4 text-xs font-mono">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex justify-between text-amber-400 font-bold mb-1">
                    <span>CAT-320 Hydraulic Excavator</span>
                    <span>ACTIVE</span>
                  </div>
                  <div className="text-slate-400">Destination: Metro Expressway Sector 4</div>
                  <div className="text-[10px] text-slate-500 mt-1">Rental: RNT-20261003-0001</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex justify-between text-emerald-400 font-bold mb-1">
                    <span>Komatsu PC200 Crawler</span>
                    <span>AVAILABLE</span>
                  </div>
                  <div className="text-slate-400">Yard: North Hub Depot Bay 12</div>
                  <div className="text-[10px] text-slate-500 mt-1">Rate: $12,500/day</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex justify-between text-sky-400 font-bold mb-1">
                    <span>Volvo L250H Wheel Loader</span>
                    <span>IN_TRANSIT</span>
                  </div>
                  <div className="text-slate-400">En route to Industrial Zone Alpha</div>
                  <div className="text-[10px] text-slate-500 mt-1">ETA: Today 15:30 IST</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solutions / Features Section */}
      <section id="services" className="py-20 px-6 border-b border-slate-800">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-amber-500">
              Operational Modules
            </h2>
            <p className="text-3xl font-black text-white">
              Built for High-Precision Site Operations
            </p>
            <p className="text-sm text-slate-400">
              Architected with distributed Spring Boot microservices backed by an automated API Gateway.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <IoHammerOutline className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-white">Equipment Registry</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Complete machinery lifecycle with real-time status transitions: Available, Rented, Dispatched, Maintenance.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <IoLayersOutline className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-white">Contractor Rentals</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Instant reservation workflow with server-validated dates, duration calculation, and automated asset lock.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
                <IoCarSportOutline className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-white">Dispatch Logistics</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Turn active rentals into coordinated delivery dispatches with pickup bays, job-site destinations, and route visualization.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <IoSpeedometerOutline className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-white">Role-Based Portals</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tailored interfaces for Contractors to manage their own rentals, and Admins to manage fleet, contractors, and approvals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="workflow" className="py-20 px-6 border-b border-slate-800 bg-slate-900/20">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-amber-500">
              Workflow
            </h2>
            <p className="text-3xl font-black text-white">Four Steps to Site Delivery</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="relative space-y-3">
              <div className="text-4xl font-black text-amber-500/30">01</div>
              <h4 className="text-base font-bold text-white">Browse & Select</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Search available heavy excavators, loaders, cranes, and compaction equipment across regional yards.
              </p>
            </div>

            <div className="relative space-y-3">
              <div className="text-4xl font-black text-amber-500/30">02</div>
              <h4 className="text-base font-bold text-white">Book Rental</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Specify operational start and end dates. Rental Service calculates duration and locks machinery status.
              </p>
            </div>

            <div className="relative space-y-3">
              <div className="text-4xl font-black text-amber-500/30">03</div>
              <h4 className="text-base font-bold text-white">Schedule Dispatch</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Set pickup hub and destination site coordinates. Dispatch team schedules carriers and transit routes.
              </p>
            </div>

            <div className="relative space-y-3">
              <div className="text-4xl font-black text-amber-500/30">04</div>
              <h4 className="text-base font-bold text-white">Track & Complete</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Follow shipment progress on interactive Leaflet maps until delivered and signed off on site.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Cloud Architecture Section */}
      <section id="metrics" className="py-20 px-6 border-b border-slate-800">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-500">
              Production Architecture
            </span>
            <h2 className="text-3xl font-black text-white leading-tight">
              Decoupled Cloud Microservices on Vercel & Render
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Designed with enterprise Service-Oriented Architecture (SOA) patterns:
            </p>
            <ul className="space-y-3 text-xs text-slate-300">
              <li className="flex items-center gap-2.5">
                <IoCheckmarkCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Frontend deployed on <strong>Vercel</strong> with instant global CDN distribution.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <IoCheckmarkCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Backend services and Spring Cloud Gateway deployed on <strong>Render</strong> via HTTPS.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <IoCheckmarkCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Stateless JWT security filter chain with role-based owner validation.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <IoCheckmarkCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Zero hardcoded ports or URLs — dynamic runtime environment injection.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4 font-mono text-xs">
            <div className="text-amber-400 font-bold">TOPOLOGY OVERVIEW</div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
              Client Browser &rarr; Vercel React SPA (HTTPS)
            </div>
            <div className="text-center text-slate-500">&darr;</div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
              Spring Cloud API Gateway (Render HTTPS)
            </div>
            <div className="text-center text-slate-500">&darr;</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 rounded bg-slate-950 border border-slate-800 text-slate-400 text-center">Contractor Svc</div>
              <div className="p-2 rounded bg-slate-950 border border-slate-800 text-slate-400 text-center">Equipment Svc</div>
              <div className="p-2 rounded bg-slate-950 border border-slate-800 text-slate-400 text-center">Rental Svc</div>
              <div className="p-2 rounded bg-slate-950 border border-slate-800 text-slate-400 text-center">Dispatch Svc</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            Ready to Streamline Fleet Logistics?
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Join enterprise contractors managing heavy earthmoving, cranes, and site logistics on BuildAsset.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              to="/register"
              className="rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors shadow-xl shadow-amber-500/20"
            >
              Register Now
            </Link>
            <Link
              to="/login"
              className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800 transition-colors"
            >
              Sign In to Portal
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 px-6 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} BuildAsset Logistics System &bull; Enterprise Heavy Equipment SOA</p>
      </footer>
    </div>
  )
}

export default LandingPage
