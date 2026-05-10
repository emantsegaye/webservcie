import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Warehouse, MapPin, Hash } from 'lucide-react'
import { useData } from '../../context/DataContext'

export default function WarehouseForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { warehouses, addWarehouse, updateWarehouse } = useData()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({ name: '', location: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState(null)

  useEffect(() => {
    if (isEdit) {
      const item = warehouses.find(w => w.id === Number(id))
      if (item) setForm({ name: item.name || '', location: item.location || '' })
    }
  }, [id, warehouses, isEdit])

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Warehouse name is required'
    if (!form.location.trim()) e.location = 'Location is required'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length) { setErrors(e2); return }
    setSubmitting(true)
    setApiError(null)
    try {
      if (isEdit) await updateWarehouse(Number(id), form)
      else await addWarehouse(form)
      navigate('/warehouses')
    } catch (err) {
      setApiError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  function set(field, val) {
    setForm(f => ({ ...f, [field]: val }))
    setErrors(er => ({ ...er, [field]: '' }))
  }

  const ic = (field) =>
    `w-full pl-10 pr-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/warehouses')}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 hover:border-gray-300 transition-all">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{isEdit ? 'Edit Warehouse' : 'Create Warehouse'}</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {isEdit ? 'Update warehouse details' : 'Register a new storage location'}
            </p>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={submitting}
          className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl transition-all shadow-sm bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 disabled:opacity-60">
          <Save size={16} />
          {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Warehouse'}
        </button>
      </div>

      {apiError && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">⚠ {apiError}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-violet-50 rounded-lg flex items-center justify-center">
              <Warehouse size={16} className="text-violet-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">Warehouse Details</p>
              <p className="text-xs text-gray-400">Name and physical location</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Warehouse Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Hash size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.name} onChange={e => set('name', e.target.value)}
                  placeholder="e.g. Main Warehouse, East Coast Hub..." className={ic('name')} />
              </div>
              {errors.name && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.location} onChange={e => set('location', e.target.value)}
                  placeholder="e.g. San Francisco, CA" className={ic('location')} />
              </div>
              {errors.location && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.location}</p>}
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
