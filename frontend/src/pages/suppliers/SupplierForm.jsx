import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Building2, User, Mail, Phone, MapPin } from 'lucide-react'
import { useData } from '../../context/DataContext'
import SearchSelect from '../../components/SearchSelect'

export default function SupplierForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { suppliers, addSupplier, updateSupplier } = useData()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({ name: '', contact: '', email: '', phone: '', address: '', status: 'Active' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState(null)

  useEffect(() => {
    if (isEdit) {
      const item = suppliers.find(s => s.id === Number(id))
      if (item) setForm({
        name: item.name || '',
        contact: item.contact || '',
        email: item.email || '',
        phone: item.phone || '',
        address: item.address || '',
        status: item.status || 'Active',
      })
    }
  }, [id, suppliers, isEdit])

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Company name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length) { setErrors(e2); return }
    setSubmitting(true)
    setApiError(null)
    try {
      if (isEdit) await updateSupplier(Number(id), form)
      else await addSupplier(form)
      navigate('/suppliers')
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
          <button onClick={() => navigate('/suppliers')}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 hover:border-gray-300 transition-all">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{isEdit ? 'Edit Supplier' : 'Create Supplier'}</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {isEdit ? 'Update supplier information' : 'Add a new supplier to your directory'}
            </p>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={submitting}
          className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl transition-all shadow-sm bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 disabled:opacity-60">
          <Save size={16} />
          {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Supplier'}
        </button>
      </div>

      {apiError && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">⚠ {apiError}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Company Information */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
              <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
                <Building2 size={16} className="text-amber-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-800 text-sm">Company Information</p>
                <p className="text-xs text-gray-400">Basic company details and status</p>
              </div>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={form.name} onChange={e => set('name', e.target.value)}
                    placeholder="e.g. TechSource Ltd." className={ic('name')} />
                </div>
                {errors.name && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Person</label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={form.contact} onChange={e => set('contact', e.target.value)}
                    placeholder="e.g. John Smith" className={ic('contact')} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <SearchSelect
                  value={form.status}
                  onChange={v => set('status', v)}
                  options={['Active', 'Inactive']}
                  placeholder="Select status..."
                />
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                <Mail size={16} className="text-blue-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-800 text-sm">Contact Details</p>
                <p className="text-xs text-gray-400">How to reach this supplier</p>
              </div>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={form.email} onChange={e => set('email', e.target.value)}
                    placeholder="e.g. john@company.com" className={ic('email')} />
                </div>
                {errors.email && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.email}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={form.phone} onChange={e => set('phone', e.target.value)}
                    placeholder="e.g. +1 555-0101" className={ic('phone')} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3.5 top-3.5 text-gray-400" />
                  <textarea value={form.address} onChange={e => set('address', e.target.value)}
                    placeholder="e.g. 123 Main St, City, State, ZIP" rows={3}
                    className="w-full pl-10 pr-4 py-3 text-sm border border-gray-200 hover:border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
