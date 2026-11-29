import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { IoConstructOutline, IoLogInOutline, IoFlashOutline } from 'react-icons/io5'

/** Credentials that are known to exist in the seeded development database. */
const DEV_CREDENTIALS = {
  ADMIN: { email: 'admin@buildasset.local', password: 'Admin@12345' },
  CONTRACTOR: { email: 'contractor@apexinfra.com', password: 'Contractor@123' },
} as const

export const LoginPage: React.FC = () => {
  const { login, isLoading, error, clearError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [localError, setLocalError] = useState<string | null>(null)

  const from = (location.state as any)?.from?.pathname || '/dashboard'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLocalError(null)
    clearError()

    if (!email.trim() || !password) {
      setLocalError('Please enter both your email address and password.')
      return
    }

    try {
      const response = await login({ email: email.trim(), password })
      if (response.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true })
      } else {
        navigate('/contractor/dashboard', { replace: true })
      }
    } catch (err: any) {
      // Error handled by AuthContext — displayed via the `error` state below
    }
  }

  /**
   * Populates the email + password fields with known development credentials.
   * This does NOT submit the form; the user still clicks "Sign In".
   * Values are set via React state so controlled inputs update immediately.
   */
  const fillDevCredentials = (role: keyof typeof DEV_CREDENTIALS) => {
    const creds = DEV_CREDENTIALS[role]
    setEmail(creds.email)
    setPassword(creds.password)
    // Clear any previous errors so the filled state looks clean
    setLocalError(null)
    clearError()
  }

  const displayError = error || localError

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 font-sans selection:bg-amber-500 selection:text-slate-950">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <IoConstructOutline className="h-6 w-6" />
            </div>
            <span className="text-2xl font-black tracking-tight text-white">BuildAsset</span>
          </Link>
          <h2 className="text-xl font-bold text-white">Welcome Back</h2>
          <p className="text-xs text-slate-400">
            Sign in to access your heavy equipment rentals and dispatch operations
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-2xl backdrop-blur-sm space-y-5">
          {displayError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-400 font-medium leading-relaxed"
            >
              {displayError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/*
             * isDarkBg={true} is passed explicitly so Input always applies
             * white text + autofill-dark CSS class regardless of className
             * matching. This is the definitive fix for text appearing black
             * on the dark login form background.
             */}
            <Input
              label="Work Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              autoComplete="email"
              isDarkBg={true}
              className="bg-slate-950 border-slate-700"
            />

            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              autoComplete="current-password"
              isDarkBg={true}
              className="bg-slate-950 border-slate-700"
            />

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-slate-400 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-amber-500/20"
                />
                <span>Remember me</span>
              </label>

              <Link
                to="/forgot-password"
                className="font-medium text-amber-400 hover:text-amber-300 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isLoading}
              leftIcon={<IoLogInOutline className="h-5 w-5" />}
            >
              Sign In to Fleet Portal
            </Button>
          </form>

          {/* Quick Test Sign-In */}
          <div className="pt-4 border-t border-slate-800 space-y-2.5">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              <IoFlashOutline className="h-3.5 w-3.5 text-amber-400" />
              <span>Quick Test Sign-In</span>
              <span className="ml-auto text-[10px] font-normal text-slate-600 normal-case">
                Dev only — clicks fill fields
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {/* Admin card */}
              <button
                type="button"
                onClick={() => fillDevCredentials('ADMIN')}
                className="px-3 py-2.5 rounded-lg border border-slate-700 bg-slate-950/60 hover:bg-slate-800 hover:border-amber-500/40 text-slate-300 text-left transition-all focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                title="Click to fill Admin credentials into the form above"
              >
                <div className="font-bold text-amber-400">Admin Account</div>
                <div className="text-[10px] text-slate-500 truncate mt-0.5">
                  {DEV_CREDENTIALS.ADMIN.email}
                </div>
                <div className="text-[9px] text-slate-600 mt-0.5">Click to autofill ↑</div>
              </button>

              {/* Contractor card */}
              <button
                type="button"
                onClick={() => fillDevCredentials('CONTRACTOR')}
                className="px-3 py-2.5 rounded-lg border border-slate-700 bg-slate-950/60 hover:bg-slate-800 hover:border-sky-500/40 text-slate-300 text-left transition-all focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                title="Click to fill Contractor credentials into the form above"
              >
                <div className="font-bold text-sky-400">Contractor Account</div>
                <div className="text-[10px] text-slate-500 truncate mt-0.5">
                  {DEV_CREDENTIALS.CONTRACTOR.email}
                </div>
                <div className="text-[9px] text-slate-600 mt-0.5">Click to autofill ↑</div>
              </button>
            </div>
          </div>

          <div className="text-center pt-2 text-xs text-slate-400">
            Don't have a contractor account?{' '}
            <Link to="/register" className="font-bold text-amber-400 hover:text-amber-300">
              Register now
            </Link>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-500">
          Secured via Spring Boot Stateless JWT Interceptors &bull; HTTPS
        </p>
      </div>
    </div>
  )
}

export default LoginPage
