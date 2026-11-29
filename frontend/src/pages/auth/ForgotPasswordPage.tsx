import React from 'react'
import { Link } from 'react-router-dom'
import { IoConstructOutline, IoArrowBackOutline, IoInformationCircleOutline } from 'react-icons/io5'

export const ForgotPasswordPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 font-sans selection:bg-amber-500 selection:text-slate-950">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <IoConstructOutline className="h-6 w-6" />
            </div>
            <span className="text-2xl font-black tracking-tight text-white">
              BuildAsset
            </span>
          </Link>
          <h2 className="text-xl font-bold text-white">Password Recovery</h2>
          <p className="text-xs text-slate-400">
            Enterprise identity management guidelines
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-2xl backdrop-blur-sm space-y-5 text-center">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-left">
            <IoInformationCircleOutline className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-200/90 leading-relaxed">
              <strong className="block text-amber-400 mb-1">Backend Notice:</strong>
              Self-service automated email password reset is not supported in the current Spring Boot microservices backend architecture.
            </div>
          </div>

          <div className="text-xs text-slate-300 space-y-3 leading-relaxed text-left">
            <p>
              To reset or update credentials for your contractor account, please contact the BuildAsset System Administrator:
            </p>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-amber-400">
              Email: admin@buildasset.local<br/>
              Support Desk: +1 (800) 555-ASSET
            </div>
            <p className="text-slate-400 text-[11px]">
              Administrators can update contractor account credentials securely via the protected <code>PUT /api/contractors/:id</code> management endpoint.
            </p>
          </div>

          <div className="pt-2">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 hover:text-amber-300"
            >
              <IoArrowBackOutline className="h-4 w-4" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForgotPasswordPage
