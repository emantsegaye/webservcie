import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, UserCog, Mail, Shield, Key, Lock, Eye, EyeOff, Phone, AlertCircle } from 'lucide-react'
import { useData, allPermissions } from '../../context/DataContext'
import SearchSelect from '../../components/SearchSelect'

export default function UserForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { users, roles, addUser, updateUser } = useData()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    name: '', email: '', password: 'password',
    role: null, // will be a role object
    status: 'Active', permissions: [], gender: '', phone: '',
  })
  const [saved, setSaved] = useState(false)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState(null)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (isEdit) {
      const item = users.find(u => u.id === Number(id))
      if (item) setForm({
        name: item.name,
        email: item.email,
        password: item.password || 'password',
        role: item.role || null,
        status: item.status,
        permissions: item.permissions || [],
        gender: item.gender || '',
        phone: item.phone || '',
      })
    }
  }, [id, users, isEdit])

  function handleRoleChange(roleId) {
    const role = roles.find(r => r.id === Number(roleId))
    setForm(f => ({ ...f, role, permissions: role ? [...role.permissions] : [] }))
  }

  function togglePermission(perm) {
    setForm(f => ({
      ...f,
      permissions: f.permissions.includes(perm)
        ? f.permissions.filter(p => p !== perm)
        : [...f.permissions, perm],
    }))
  }

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length) { setErrors(e2); return }
    setApiError(null)
    try {
      // Send role as object with just id (backend expects role_id via @ManyToOne)
      const payload = { ...form, role: form.role ? { id: form.role.id } : null }
      if (isEdit) await updateUser(Number(id), payload)
      else await addUser(payload)
      setSaved(true)
      setTimeout(() => navigate('/users'), 800)
    } catch (err) {
      setApiError(err.message)
    }
  }

  function set(field, val) {
    setForm(f => ({ ...f, [field]: val }))
    setErrors(er => ({ ...er, [field]: '' }))
  }

  const ic = (field) =>
    `w-full pl-10 pr-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`

  const permLabel = (p) => p.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/users')}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{isEdit ? 'Edit User' : 'Create User'}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{isEdit ? 'Update user details and access' : 'Add a new system user'}</p>
          </div>
        </div>
        <button onClick={handleSubmit}
          className={`flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl transition-all shadow-sm
            ${saved ? 'bg-emerald-500 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'}`}>
          <Save size={16} />
          {saved ? 'Saved!' : isEdit ? 'Save Changes' : 'Create User'}
        </button>
      </div>

      {apiError && (
        <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          <AlertCircle size={15} /> {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* User Information */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
              <UserCog size={16} className="text-indigo-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">User Information</p>
              <p className="text-xs text-gray-400">Name, email, password and account status</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name <span className="text-red-500">*</span></label>
              <div className="relative">
                <UserCog size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Abebe Kebede" className={ic('name')} />
              </div>
              {errors.name && <p className="text-xs text-red-500 mt-1.5">&#9888; {errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address <span className="text-red-500">*</span></label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.email} onChange={e => set('email', e.target.value)} placeholder="e.g. user@invenpro.com" className={ic('email')} />
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-1.5">&#9888; {errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password {!isEdit && <span className="text-xs text-gray-400 font-normal ml-1">(default: "password")</span>}
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.password} onChange={e => set('password', e.target.value)}
                  type={showPassword ? 'text' : 'password'} placeholder="password"
                  className={`${ic('password')} pr-10`} />
                <button type="button" onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <SearchSelect value={form.status} onChange={v => set('status', v)} options={['Active', 'Inactive']} placeholder="Select status..." />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
              <SearchSelect value={form.gender} onChange={v => set('gender', v)} options={['Male', 'Female', 'Other']} placeholder="Select gender..." />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="e.g. +251 91 234 5678" className={ic('phone')} />
              </div>
            </div>
          </div>
        </div>

        {/* Assign Role */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-violet-50 rounded-lg flex items-center justify-center">
              <Shield size={16} className="text-violet-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">Assign Role</p>
              <p className="text-xs text-gray-400">Clicking a role auto-fills permissions below</p>
            </div>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {roles.map(role => (
                <button key={role.id} type="button" onClick={() => handleRoleChange(role.id)}
                  className={`p-4 rounded-xl border-2 text-left transition-all
                    ${form.role?.id === role.id
                      ? 'border-indigo-500 bg-indigo-50 shadow-sm shadow-indigo-100'
                      : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50 bg-white'}`}>
                  <p className={`text-sm font-semibold ${form.role?.id === role.id ? 'text-indigo-700' : 'text-gray-700'}`}>{role.name}</p>
                  <p className="text-xs text-gray-400 mt-1 leading-tight">{role.description}</p>
                  <p className={`text-xs mt-2 font-medium ${form.role?.id === role.id ? 'text-indigo-500' : 'text-gray-400'}`}>
                    {role.permissions.length} perms
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Assign Permissions */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
              <Key size={16} className="text-amber-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">Assign Permissions</p>
              <p className="text-xs text-gray-400">{form.permissions.length} of {allPermissions.length} selected</p>
            </div>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {allPermissions.map(perm => (
                <label key={perm}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all
                    ${form.permissions.includes(perm) ? 'border-indigo-300 bg-indigo-50' : 'border-gray-200 hover:border-indigo-200 hover:bg-gray-50 bg-white'}`}>
                  <input type="checkbox" checked={form.permissions.includes(perm)} onChange={() => togglePermission(perm)}
                    className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500" />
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
