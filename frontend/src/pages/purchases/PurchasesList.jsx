import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search, ShoppingBag, Eye } from 'lucide-react'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useData } from '../../context/DataContext'

export default function PurchasesList() {
  const { purchases, purchasesLoading, deletePurchase } = useData()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const filtered = purchases.filter(p => {
    const poNo = (p.poNo || '').toLowerCase()
    const product = (p.product?.name || '').toLowerCase()
    const supplier = (p.supplier?.name || '').toLowerCase()
    const q = search.toLowerCase()
    return poNo.includes(q) || product.includes(q) || supplier.includes(q)
  })

  function openDelete(id) { setDeleteId(id); setConfirm(true) }
  async function handleDelete() { await deletePurchase(deleteId); setConfirm(false) }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Purchases</h2>
          <p className="text-sm text-gray-500 mt-0.5">Track all purchase orders</p>
        </div>
        <button onClick={() => navigate('/purchases/create')}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 active:scale-95 transition-all shadow-sm shadow-indigo-200">
          <Plus size={16} /> New Purchase
        </button>
      </div>

      <div className="relative w-full sm:w-72">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search purchases..."
          className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <ShoppingBag size={18} className="text-indigo-500" />
          <span className="font-semibold text-gray-800">All Purchases</span>
          <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">{filtered.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                {['PO No', 'Product', 'Category', 'Supplier', 'Warehouse', 'Qty', 'Unit Price', 'Total', 'Date', 'Actions'].map(h => (
                  <th key={h} className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${h === 'Actions' ? 'text-right' : ''}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {purchasesLoading && (
                <tr><td colSpan={10} className="px-6 py-12 text-center text-gray-400">Loading purchases...</td></tr>
              )}
              {!purchasesLoading && filtered.length === 0 && (
                <tr><td colSpan={10} className="px-6 py-12 text-center text-gray-400">No purchases found.</td></tr>
              )}
              {!purchasesLoading && filtered.map(item => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs text-indigo-600 font-semibold">{item.poNo}</td>
                  <td className="px-6 py-4 font-medium text-gray-800">{item.product?.name || '—'}</td>
                  <td className="px-6 py-4 text-gray-500">{item.product?.category?.name || '—'}</td>
                  <td className="px-6 py-4 text-gray-500">{item.supplier?.name || '—'}</td>
                  <td className="px-6 py-4 text-gray-500">{item.warehouse?.name || '—'}</td>
                  <td className="px-6 py-4 text-gray-700">{item.qty}</td>
                  <td className="px-6 py-4 text-gray-700">ETB {Number(item.unitPrice).toFixed(2)}</td>
                  <td className="px-6 py-4 font-semibold text-gray-800">ETB {Number(item.total).toFixed(2)}</td>
                  <td className="px-6 py-4 text-gray-500">{item.date}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => navigate(`/purchases/${item.id}`)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Eye size={15} /></button>
                      <button onClick={() => navigate(`/purchases/edit/${item.id}`)} className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"><Pencil size={15} /></button>
                      <button onClick={() => openDelete(item.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} onConfirm={handleDelete} />
    </div>
  )
}
