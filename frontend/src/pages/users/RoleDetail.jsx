import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Shield, Key } from 'lucide-react'
import { useData, allPermissions } from '../../context/DataContext'

const permLabel = (p) => p.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

export default function RoleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { roles, updateRole } = useData()
  const item = roles.find(r => r.id === Number(id))

  if (!item) return (
    <div className="flex flex-col items-center justify-center py-24 text-gray-400">
      <Shield size={40} className="mb-3 opacity-30" />
      <p className="text-sm">Role not found.</p>
      <button onClick={() => navigate('/roles')} className="mt-4 text-sm text-indigo-600 hover:underline">Back to Roles</button>
    </div>
  )

  function togglePermission(perm) {
    const perms = item.permissions.includes(perm)
      ? item.permissions.filter(p => p !== perm)
      : [...item.permissions, perm]
    updateRole(item.id, { ...item, permissions: perms })
  }

  function toggleAll() {
    const perms = item.permissions.length === allPermissions.length ? [] : [...allPermissions]
    updateRole(item.id, { ...item, permissions: perms })
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/roles')} className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all"><ArrowLeft size={18} /></button>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-violet-100 rounded-xl flex items-center justify-center"><Shield size={22} className="text-violet-600" /></div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{item.name}</h2>
              <p className="text-sm text-gray-500 mt-0.5">{item.description}</p>
            </div>
          </div>
        </div>
        <button onClick={() => navigate(`/roles/edit/${item.id}`)}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
          <Pencil size={15} /> Edit
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center"><Key size={15} className="text-amber-600" /></div>
          <p className="font-semibold text-gray-800 text-sm">Permissions</p>
          <span className="ml-2 text-xs text-indigo-600 font-medium">{item.permissions.length} of {allPermissions.length}</span>
          <button onClick={toggleAll} className="ml-auto text-xs font-medium text-indigo-600 hover:text-indigo-800 px-3 py-1.5 bg-indigo-50 rounded-lg transition-colors">
            {item.permissions.length === allPermissions.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>
        <div className="p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {allPermissions.map(perm => (
            <button key={perm} onClick={() => togglePermission(perm)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition-all text-sm
                ${item.permissions.includes(perm) ? 'border-indigo-300 bg-indigo-50 text-indigo-700 font-medium' : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50'}`}>
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${item.permissions.includes(perm) ? 'bg-indigo-500' : 'bg-gray-300'}`} />
              {permLabel(perm)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
