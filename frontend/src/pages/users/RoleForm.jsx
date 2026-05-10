import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Shield, Key, Hash, FileText, AlertCircle } from 'lucide-react'
import { useData, allPermissions } from '../../context/DataContext'

export default function RoleForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { roles, addRole, updateRole } = useData()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({ name: '', description: '', permissions: [] })
  const [saved, setSaved] = useState(false)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState(null)

  useEffect(() => {
    if (isEdit) {
      const item = roles.find(r => r.id === Number(id))
      if (item) setForm({ name: item.name, description: item.description, permissions: [...item.permissions] })
    }
  }, [id, roles, isEdit])

  function togglePermission(perm) {
    setForm(f => ({
      ...f,
      permissions: f.permissions.includes(perm)
        ? f.permissions.filter(p => p !== perm)
        : [...f.permissions, perm],
    }))
  }

  function toggleAll() {
    setForm(f => ({
      ...f,
      permissions: f.permissions.length === allPermissions.length ? [] : [...allPermissions],
    }))
  }

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Role name is required'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length) { setErrors(e2); return }
    setApiError(null)
    try {
      if (isEdit) await updateRole(Number(id), form)
      else await addRole(form)
      setSaved(true)
      setTimeout(() => navigate('/roles'), 800)
    } catch (err) {
      setApiError(err.message)
    }
  }

  function set(field, val) {
    setForm(f => ({ ...f, [field]: val }))
    setErrors(er => ({ ...er, [field]: '' }))
  }

  const permLabel = (p) => p.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/roles')}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{isEdit ? 'Edit Role' : 'Create Role'}</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {isEdit ? 'Update role and its permissions' : 'Define a new role with specific permissions'}
            </p>
          </div>
        </div>
        <button
          onClick={handleSubmit}
          className={`flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl transition-all shadow-sm
            ${saved ? 'bg-emerald-500 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'}`}
        >
          <Save size={16} />
          {saved ? 'Saved!' : isEdit ? 'Save Changes' : 'Create Role'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {apiError && (
          <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
            <AlertCircle size={15} /> {apiError}
          </div>
        )}

        {/* Card 1: Role Information */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-violet-50 rounded-lg flex items-center justify-center">
              <Shield size={16} className="text-violet-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">Role Information</p>
              <p className="text-xs text-gray-400">Name and description for this role</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Role Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Hash size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  placeholder="e.g. Manager, Sales Rep..."
                  className={`w-full pl-10 pr-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors.name ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}
                />
              </div>
              {errors.name && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.name}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <div className="relative">
                <FileText size={16} className="absolute left-3.5 top-3.5 text-gray-400" />
                <textarea
                  value={form.description}
                  onChange={e => set('description', e.target.value)}
                  placeholder="Describe what this role can do..."
                  rows={3}
                  className="w-full pl-10 pr-4 py-3 text-sm border border-gray-200 hover:border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Permissions */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
              <Key size={16} className="text-amber-600" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-800 text-sm">Permissions</p>
              <p className="text-xs text-gray-400">
                {form.permissions.length} of {allPermissions.length} selected
              </p>
            </div>
            <button
              type="button"
              onClick={toggleAll}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
            >
              {form.permissions.length === allPermissions.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {allPermissions.map(perm => (
                <label
                  key={perm}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all
                    ${form.permissions.includes(perm)
                      ? 'border-indigo-300 bg-indigo-50'
                      : 'border-gray-200 hover:border-indigo-200 hover:bg-gray-50 bg-white'}`}
                >
                  <input
                    type="checkbox"
                    checked={form.permissions.includes(perm)}
                    onChange={() => togglePermission(perm)}
                    className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                  />
                  <span className={`text-sm font-medium ${form.permissions.includes(perm) ? 'text-indigo-700' : 'text-gray-600'}`}>
                    {permLabel(perm)}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
