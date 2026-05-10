import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search, Warehouse, MapPin, Eye, Loader2 } from 'lucide-react'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useData } from '../../context/DataContext'

export default function WarehousesList() {
  const { warehouses, warehousesLoading, warehousesError, deleteWarehouse } = useData()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [deleteError, setDeleteError] = useState(null)

  const filtered = warehouses.filter(w =>
    w.name.toLowerCase().includes(search.toLowerCase()) ||
    (w.location || '').toLowerCase().includes(search.toLowerCase())
  )

  function openDelete(id) { setDeleteId(id); setConfirm(true); setDeleteError(null) }
  async function handleDelete() {
    try {
      await deleteWarehouse(deleteId)
      setConfirm(false)
    } catch (err) {
      setDeleteError(err.message)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Warehouses</h2>
          <p className="text-sm text-gray-500 mt-0.5">Manage your storage locations</p>
        </div>
        <button onClick={() => navigate('/warehouses/create')}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 active:scale-95 transition-all shadow-sm shadow-indigo-200">
          <Plus size={16} /> Add Warehouse
        </button>
      </div>

      <div className="relative w-full sm:w-72">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search warehouses..."
          className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
      </div>

      {warehousesLoading ? (
        <div className="flex items-center justify-center py-16 gap-2 text-gray-400">
          <Loader2 size={18} className="animate-spin" /> Loading warehouses...
        </div>
      ) : warehousesError ? (
        <div className="bg-white rounded-2xl border border-gray-100 px-6 py-12 text-center text-red-500 text-sm">{warehousesError}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.length === 0 && (
            <div className="col-span-full bg-white rounded-2xl border border-gray-100 py-16 text-center text-gray-400">No warehouses found.</div>
          )}
          {filtered.map((item, i) => (
            <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-indigo-100 transition-all group">
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 bg-violet-100 rounded-xl flex items-center justify-center">
                  <Warehouse size={20} className="text-violet-600" />
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => navigate(`/warehouses/${item.id}`)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Eye size={14} /></button>
                  <button onClick={() => navigate(`/warehouses/edit/${item.id}`)} className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"><Pencil size={14} /></button>
                  <button onClick={() => openDelete(item.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="mt-4">
                <h3 className="font-semibold text-gray-800 text-base">{item.name}</h3>
                <div className="flex items-center gap-1.5 mt-1.5 text-sm text-gray-500">
                  <MapPin size={13} className="text-gray-400 flex-shrink-0" />
                  <span>{item.location || '—'}</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                <span className="text-xs text-gray-400">#{String(i + 1).padStart(3, '0')}</span>
                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">Active</span>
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
