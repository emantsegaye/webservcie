import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, UserCog, Mail, Shield, Key, Check, X, Loader2 } from 'lucide-react'
import { useData, allPermissions } from '../../context/DataContext'

const permLabel = (p) => p.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

function EditableField({ label, value, onSave }) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(value)
  function save() { onSave(val); setEditing(false) }
  function cancel() { setVal(value); setEditing(false) }
  return (
    <div className="group flex items-start justify-between py-3.5 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500 w-36 flex-shrink-0 pt-0.5">{label}</span>
      {editing ? (
        <div className="flex items-center gap-2 flex-1">
          <input value={val} onChange={e => setVal(e.target.value)} autoFocus
            className="flex-1 px-3 py-1.5 text-sm border border-indigo-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <button onClick={save} className="p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"><Check size={13} /></button>
          <button onClick={cancel} className="p-1.5 bg-gray-100 text-gray-500 rounded-lg hover:bg-gray-200"><X size={13} /></button>
        </div>
      ) : (
        <div className="flex items-center gap-2 flex-1 justify-end">
          <span className="text-sm font-medium text-gray-800 text-right">{value || '—'}</span>
          <button onClick={() => setEditing(true)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-indigo-600 rounded transition-all"><Pencil size={13} /></button>
        </div>
      )}
    </div>
  )
}

export default function UserDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { users, usersLoading, roles, updateUser } = useData()
  const item = users.find(u => u.id === Number(id))

  if (usersLoading) return (
    <div className="flex items-center justify-center py-24 gap-2 text-gray-400">
      <Loader2 size={20} className="animate-spin" /> Loading...
    </div>
  )

  if (!item) return (
    <div className="flex flex-col items-center justify-center py-24 text-gray-400">
      <UserCog size={40} className="mb-3 opacity-30" />
      <p className="text-sm">User not found.</p>
      <button onClick={() => navigate('/users')} className="mt-4 text-sm text-indigo-600 hover:underline">Back to Users</button>
    </div>
  )

  function save(field) {
    return (val) => updateUser(item.id, { ...item, [field]: val, role: item.role ? { id: item.role.id } : null })
  }

  function toggleRole(roleId) {
    const role = roles.find(r => r.id === roleId)
    updateUser(item.id, { ...item, role: { id: roleId }, permissions: role ? [...role.permissions] : item.permissions })
  }

  function togglePermission(perm) {
    const perms = item.permissions.includes(perm)
      ? item.permissions.filter(p => p !== perm)
      : [...item.permissions, perm]
    updateUser(item.id, { ...item, permissions: perms, role: item.role ? { id: item.role.id } : null })
  }

  function toggleStatus() {
    updateUser(item.id, { ...item, status: item.status === 'Active' ? 'Inactive' : 'Active', role: item.role ? { id: item.role.id } : null })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/users')} className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all"><ArrowLeft size={18} /></button>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-base">
              {item.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{item.name}</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {item.email} · <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full">{item.role?.name || '—'}</span>
              </p>
            </div>
          </div>
        </div>
        <button onClick={() => navigate(`/users/edit/${item.id}`)}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
          <Pencil size={15} /> Edit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Account info */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center"><UserCog size={15} className="text-indigo-600" /></div>
            <p className="font-semibold text-gray-800 text-sm">Account Info</p>
            <span className="ml-auto text-xs text-gray-400">Hover to edit</span>
          </div>
          <div className="px-6 py-2">
            <EditableField label="Full Name" value={item.name} onSave={save('name')} />
            <EditableField label="Email" value={item.email} onSave={save('email')} />
            <div className="flex items-center justify-between py-3.5 border-b border-gray-100">
              <span className="text-sm text-gray-500 w-36">Status</span>
              <button onClick={toggleStatus}
                className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all cursor-pointer
                  ${item.status === 'Active' ? 'bg-emerald-100 text-emerald-700 border-emerald-300 hover:bg-emerald-200' : 'bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200'}`}>
                {item.status} — click to toggle
              </button>
            </div>
          </div>
        </div>

        {/* Role */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-violet-50 rounded-lg flex items-center justify-center"><Shield size={15} className="text-violet-600" /></div>
            <p className="font-semibold text-gray-800 text-sm">Role</p>
            <span className="ml-auto text-xs text-gray-400">Click to switch</span>
          </div>
          <div className="p-4 grid grid-cols-2 gap-2">
            {roles.map(role => (
              <button key={role.id} onClick={() => toggleRole(role.id)}
                className={`p-3 rounded-xl border-2 text-left transition-all
                  ${item.role?.id === role.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
                <p className={`text-sm font-semibold ${item.role?.id === role.id ? 'text-indigo-700' : 'text-gray-700'}`}>{role.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{role.permissions.length} perms</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Permissions */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center"><Key size={15} className="text-amber-600" /></div>
          <p className="font-semibold text-gray-800 text-sm">Permissions</p>
          <span className="ml-2 text-xs text-indigo-600 font-medium">{item.permissions?.length || 0} assigned</span>
          <span className="ml-auto text-xs text-gray-400">Click to toggle</span>
        </div>
        <div className="p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {allPermissions.map(perm => (
            <button key={perm} onClick={() => togglePermission(perm)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition-all text-sm
                ${item.permissions?.includes(perm) ? 'border-indigo-300 bg-indigo-50 text-indigo-700 font-medium' : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50'}`}>
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${item.permissions?.includes(perm) ? 'bg-indigo-500' : 'bg-gray-300'}`} />
              {permLabel(perm)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
