import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Truck, Mail, Building2, Check, X, Loader2 } from 'lucide-react'
import { useData } from '../../context/DataContext'

function EditableField({ label, value, onSave, multiline }) {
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
        <div className="flex items-start gap-2 flex-1">
          {multiline
            ? <textarea value={val} onChange={e => setVal(e.target.value)} autoFocus rows={2}
                className="flex-1 px-3 py-1.5 text-sm border border-indigo-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
            : <input value={val} onChange={e => setVal(e.target.value)} autoFocus
                className="flex-1 px-3 py-1.5 text-sm border border-indigo-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          }
          <div className="flex flex-col gap-1 pt-0.5">
            <button onClick={save} disabled={saving} className="p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
              {saving ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
            </button>
            <button onClick={cancel} className="p-1.5 bg-gray-100 text-gray-500 rounded-lg hover:bg-gray-200 transition-colors"><X size={13} /></button>
          </div>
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

function StatusToggle({ value, onSave }) {
  const [saving, setSaving] = useState(false)
  async function toggle(s) {
    setSaving(true)
    try { await onSave(s) }
    finally { setSaving(false) }
  }
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-gray-100">
      <span className="text-sm text-gray-500 w-36">Status</span>
      <div className="flex gap-2">
        {['Active', 'Inactive'].map(s => (
          <button key={s} onClick={() => toggle(s)} disabled={saving}
            className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all
              ${value === s ? (s === 'Active' ? 'bg-emerald-100 text-emerald-700 border-emerald-300' : 'bg-gray-100 text-gray-600 border-gray-300') : 'border-gray-200 text-gray-400 hover:border-gray-300'}`}>
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function SupplierDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { suppliers, suppliersLoading, updateSupplier } = useData()
  const item = suppliers.find(s => s.id === Number(id))

  if (suppliersLoading) return (
    <div className="flex items-center justify-center py-24 gap-2 text-gray-400">
      <Loader2 size={18} className="animate-spin" /> Loading...
    </div>
  )

  if (!item) return (
    <div className="flex flex-col items-center justify-center py-24 text-gray-400">
      <Truck size={40} className="mb-3 opacity-30" />
      <p className="text-sm">Supplier not found.</p>
      <button onClick={() => navigate('/suppliers')} className="mt-4 text-sm text-indigo-600 hover:underline">Back to Suppliers</button>
    </div>
  )

  function save(field) {
    return (val) => updateSupplier(item.id, { ...item, [field]: val })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/suppliers')} className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all"><ArrowLeft size={18} /></button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{item.name}</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {item.contact || '—'} ·{' '}
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${item.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                {item.status}
              </span>
            </p>
          </div>
        </div>
        <button onClick={() => navigate(`/suppliers/edit/${item.id}`)}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
          <Pencil size={15} /> Edit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center"><Building2 size={15} className="text-amber-600" /></div>
            <p className="font-semibold text-gray-800 text-sm">Company Info</p>
            <span className="ml-auto text-xs text-gray-400">Hover to edit</span>
          </div>
          <div className="px-6 py-2">
            <EditableField label="Company Name" value={item.name} onSave={save('name')} />
            <EditableField label="Contact Person" value={item.contact || ''} onSave={save('contact')} />
            <StatusToggle value={item.status} onSave={save('status')} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center"><Mail size={15} className="text-blue-600" /></div>
            <p className="font-semibold text-gray-800 text-sm">Contact Details</p>
          </div>
          <div className="px-6 py-2">
            <EditableField label="Email" value={item.email || ''} onSave={save('email')} />
            <EditableField label="Phone" value={item.phone || ''} onSave={save('phone')} />
            <EditableField label="Address" value={item.address || ''} onSave={save('address')} multiline />
          </div>
        </div>
      </div>
    </div>
  )
}
