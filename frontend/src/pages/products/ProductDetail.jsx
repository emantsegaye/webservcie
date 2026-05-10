import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Package, Check, X, Loader2 } from 'lucide-react'
import { useData } from '../../context/DataContext'

function EditableField({ label, value, onSave }) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(value)
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    try { await onSave(val); setEditing(false) }
    finally { setSaving(false) }
  }
  function cancel() { setVal(value); setEditing(false) }

  return (
    <div className="group flex items-start justify-between py-3.5 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500 w-36 flex-shrink-0 pt-0.5">{label}</span>
      {editing ? (
        <div className="flex items-center gap-2 flex-1">
          <input value={val} onChange={e => setVal(e.target.value)} autoFocus
            className="flex-1 px-3 py-1.5 text-sm border border-indigo-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <button onClick={save} disabled={saving} className="p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
          </button>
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

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { products, productsLoading, updateProduct } = useData()
  const item = products.find(p => p.id === Number(id))

  if (productsLoading) return (
    <div className="flex items-center justify-center py-24 gap-2 text-gray-400">
      <Loader2 size={18} className="animate-spin" /> Loading...
    </div>
  )

  if (!item) return (
    <div className="flex flex-col items-center justify-center py-24 text-gray-400">
      <Package size={40} className="mb-3 opacity-30" />
      <p className="text-sm">Product not found.</p>
      <button onClick={() => navigate('/products')} className="mt-4 text-sm text-indigo-600 hover:underline">Back to Products</button>
    </div>
  )

  // inline save for name only; category changes go through the edit form
  function saveName(val) {
    return updateProduct(item.id, { name: val, category: { id: item.category?.id } })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/products')} className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all"><ArrowLeft size={18} /></button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{item.name}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{item.category?.name || '—'}</p>
          </div>
        </div>
        <button onClick={() => navigate(`/products/edit/${item.id}`)}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
          <Pencil size={15} /> Edit
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center"><Package size={15} className="text-indigo-600" /></div>
          <p className="font-semibold text-gray-800 text-sm">Product Details</p>
          <span className="ml-auto text-xs text-gray-400">Hover name to edit inline</span>
        </div>
        <div className="px-6 py-2">
          <EditableField label="Product Name" value={item.name} onSave={saveName} />
          <div className="flex items-center justify-between py-3.5 border-b border-gray-100">
            <span className="text-sm text-gray-500 w-36">Category</span>
            <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-full">
              {item.category?.name || '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
