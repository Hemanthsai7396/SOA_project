import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { equipmentApi } from '../../api/equipmentApi'
import { EQUIPMENT_CATEGORIES, EquipmentCreateRequest } from '../../types/api'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import { IoConstructOutline, IoArrowBackOutline, IoSaveOutline } from 'react-icons/io5'

export const EquipmentCreate: React.FC = () => {
  const navigate = useNavigate()

  const [formData, setFormData] = useState<EquipmentCreateRequest>({
    equipmentCode: '',
    name: '',
    description: '',
    category: 'Excavators',
    brand: '',
    model: '',
    dailyRate: 8500,
    location: '',
  })

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'dailyRate' ? Number(value) : value,
    }))
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    if (!formData.equipmentCode.trim() || !formData.name.trim() || !formData.location.trim()) {
      setError('Please fill out all required fields marked with *.')
      setIsLoading(false)
      return
    }

    if (formData.dailyRate <= 0) {
      setError('Daily rental rate must be greater than zero.')
      setIsLoading(false)
      return
    }

    try {
      const created = await equipmentApi.create({
        equipmentCode: formData.equipmentCode.trim().toUpperCase(),
        name: formData.name.trim(),
        description: formData.description?.trim() || undefined,
        category: formData.category,
        brand: formData.brand?.trim() || undefined,
        model: formData.model?.trim() || undefined,
        dailyRate: formData.dailyRate,
        location: formData.location.trim(),
      })

      navigate(`/equipment/${created.id}`, { replace: true })
    } catch (err: any) {
      setError(err.message || 'Failed to register machinery with Equipment Service.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between">
        <Link
          to="/equipment"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <IoArrowBackOutline className="h-4 w-4" />
          <span>Back to Fleet Catalog</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <IoConstructOutline className="h-6 w-6 text-amber-500" />
            <span>Register Heavy Equipment Asset</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Add new machinery to the centralized fleet database. Initial status will automatically be set to <strong>AVAILABLE</strong>.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Equipment Code"
              name="equipmentCode"
              required
              value={formData.equipmentCode}
              onChange={handleChange}
              placeholder="e.g. EQ-CAT-320D"
              helperText="Unique fleet tracking identifier"
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                {EQUIPMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="Equipment Display Name"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Caterpillar 320D Hydraulic Excavator (20T)"
          />

          <div className="grid sm:grid-cols-3 gap-4">
            <Input
              label="Brand / Make"
              name="brand"
              value={formData.brand || ''}
              onChange={handleChange}
              placeholder="Caterpillar"
            />
            <Input
              label="Model"
              name="model"
              value={formData.model || ''}
              onChange={handleChange}
              placeholder="320D"
            />
            <Input
              label="Daily Rate ($/day)"
              name="dailyRate"
              type="number"
              min="1"
              required
              value={formData.dailyRate}
              onChange={handleChange}
              placeholder="8500"
            />
          </div>

          <Input
            label="Depot / Yard Location"
            name="location"
            required
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g. North Hub Yard, Bay 4"
            helperText="Physical storage yard where machine is dispatched from"
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Technical Description / Capabilities
            </label>
            <textarea
              name="description"
              rows={3}
              value={formData.description || ''}
              onChange={handleChange}
              placeholder="Enter technical specifications, operating tonnage, boom length, bucket capacity, maintenance requirements..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/equipment')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              leftIcon={<IoSaveOutline className="h-4 w-4" />}
            >
              Register Equipment
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EquipmentCreate
