import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search, Shield, Eye, Loader2 } from 'lucide-react'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useData } from '../../context/DataContext'

const permLabel = (p) => p.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

export default function RolesList() {
  const { roles, rolesLoading, rolesError, deleteRole } = useData()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [deleteError, setDeleteError] = useState(null)

  const filtered = (roles || []).filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      (r.description || '').toLowerCase().includes(search.toLowerCase())
  )

  function openDelete(id) {
    setDeleteId(id)
    setConfirm(true)
    setDeleteError(null)
  }

  async function handleDelete() {
    try {
      await deleteRole(deleteId)
      setConfirm(false)
    } catch (err) {
      setDeleteError(err.message)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Roles</h2>
          <p className="text-sm text-gray-500 mt-0.5">Define roles and their permission sets</p>
        </div>
        <button
          onClick={() => navigate('/roles/create')}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 active:scale-95 transition-all shadow-sm shadow-indigo-200"
        >
          <Plus size={16} /> Add Role
        </button>
      </div>

      {/* Search */}
      <div className="relative w-full sm:w-72">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search roles..."
          className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>

      {/* States */}
      {rolesLoading && (
        <div className="flex items-center justify-center py-16 gap-2 text-gray-400">
          <Loader2 size={18} className="animate-spin" />
          <span>Loading roles...</span>
        </div>
      )}

      {rolesError && (
        <div className="bg-white rounded-2xl border border-red-100 py-12 text-center text-red-500 text-sm">
          {rolesError}
        </div>
      )}

      {!rolesLoading && !rolesError && filtered.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center text-gray-400">
          No roles found.
        </div>
      )}

      {/* Grid */}
      {!rolesLoading && !rolesError && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {filtered.map((role) => (
            <div
              key={role.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md hover:border-indigo-100 transition-all group"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
                    <Shield size={18} className="text-violet-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{role.name}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">{role.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => navigate('/roles/' + role.id)}
                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  >
                    <Eye size={14} />
                  </button>
                  <button
                    onClick={() => navigate('/roles/edit/' + role.id)}
                    className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => openDelete(role.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-50">
                <p className="text-xs font-medium text-gray-500 mb-2">
                  {(role.permissions || []).length} Permissions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(role.permissions || []).slice(0, 6).map((p) => (
                    <span
                      key={p}
                      className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md font-medium"
                    >
                      {permLabel(p)}
                    </span>
                  ))}
                  {(role.permissions || []).length > 6 && (
                    <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-md">
                      +{role.permissions.length - 6} more
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={handleDelete}
        error={deleteError}
      />
    </div>
  )
}
