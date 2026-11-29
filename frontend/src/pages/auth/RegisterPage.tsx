import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { IoConstructOutline, IoCheckmarkCircleOutline, IoIdCardOutline } from 'react-icons/io5'

export const RegisterPage: React.FC = () => {
  const { register, login, isLoading, error, clearError } = useAuth()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    companyName: '',
    address: '',
    password: '',
    confirmPassword: '',
  })

  const [validationError, setValidationError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [registeredContractorId, setRegisteredContractorId] = useState<number | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setValidationError(null)
    clearError()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError(null)

    if (formData.password.length < 8 || formData.password.length > 72) {
      setValidationError('Password must be between 8 and 72 characters long.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setValidationError('Passwords do not match.')
      return
    }

    try {
      const contractorResponse = await register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone.trim(),
        companyName: formData.companyName.trim(),
        address: formData.address.trim() || undefined,
      })

      // Show the backend-generated contractor ID immediately
      const assignedId = contractorResponse?.id
      setRegisteredContractorId(assignedId ?? null)
      setSuccessMessage(
        `Registration successful! Your Contractor ID is #${assignedId}. Logging you into your portal...`
      )

      // Auto-login after short delay so user can see their ID
      setTimeout(async () => {
        try {
          await login({
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
          })
          navigate('/contractor/dashboard', { replace: true })
        } catch {
          navigate('/login')
        }
      }, 2000)
    } catch (err: any) {
      // Backend error displayed via context error
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 py-12 font-sans selection:bg-amber-500 selection:text-slate-950">
      <div className="w-full max-w-xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <IoConstructOutline className="h-6 w-6" />
            </div>
            <span className="text-2xl font-black tracking-tight text-white">
              BuildAsset
            </span>
          </Link>
          <h2 className="text-xl font-bold text-white">Contractor Registration</h2>
          <p className="text-xs text-slate-400">
            Create an enterprise account to reserve and dispatch construction equipment
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-2xl backdrop-blur-sm space-y-5">

          {/* Success + Contractor ID Display */}
          {successMessage && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                <IoCheckmarkCircleOutline className="h-5 w-5 shrink-0" />
                <span>{successMessage}</span>
              </div>
              {registeredContractorId != null && (
                <div className="flex items-center gap-3 mt-2 p-3 rounded-lg bg-emerald-900/30 border border-emerald-500/20">
                  <IoIdCardOutline className="h-6 w-6 text-emerald-300 shrink-0" />
                  <div>
                    <div className="text-[10px] text-emerald-500 uppercase font-bold tracking-wider">Your Contractor ID (keep this safe)</div>
                    <div className="text-xl font-black text-emerald-300">#{registeredContractorId}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {(error || validationError) && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-400 font-medium">
              {error || validationError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="First Name"
                name="firstName"
                required
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Marcus"
                className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
              />
              <Input
                label="Last Name"
                name="lastName"
                required
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Vance"
                className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Work Email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="marcus@apexinfra.com"
                className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
              />
              <Input
                label="Phone Number"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>

            <Input
              label="Company Name"
              name="companyName"
              required
              value={formData.companyName}
              onChange={handleChange}
              placeholder="Apex Infrastructure & Engineering Ltd"
              className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
            />

            <Input
              label="Headquarters / Operational Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Building 4, Sector 7 Industrial Corridor"
              className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
            />

            <div className="grid sm:grid-cols-2 gap-4 pt-1">
              <Input
                label="Password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Min 8 characters"
                helperText="Must be 8-72 characters"
                className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
              />
              <Input
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-3"
              isLoading={isLoading}
            >
              Complete Contractor Registration
            </Button>
          </form>

          <div className="text-center pt-2 text-xs text-slate-400">
            Already registered with BuildAsset?{' '}
            <Link to="/login" className="font-bold text-amber-400 hover:text-amber-300">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
