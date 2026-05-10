import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search, ShoppingCart, Eye } from 'lucide-react'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useData } from '../../context/DataContext'

export default function SalesList() {
  const { sales, salesLoading, deleteSale } = useData()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const filtered = sales.filter(s => {
    const q = search.toLowerCase()
    return (s.invoiceNo || '').toLowerCase().includes(q) ||
      (s.customer?.name || '').toLowerCase().includes(q) ||
      (s.product?.name || '').toLowerCase().includes(q)
  })

  function openDelete(id) { setDeleteId(id); setConfirm(true) }
  async function handleDelete() { await deleteSale(deleteId); setConfirm(false) }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Sales</h2>
          <p className="text-sm text-gray-500 mt-0.5">Track and manage all sales transactions</p>
        </div>
        <button onClick={() => navigate('/sales/create')}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 active:scale-95 transition-all shadow-sm shadow-indigo-200">
          <Plus size={16} /> New Sale
        </button>
      </div>

      <div className="relative w-full sm:w-72">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search sales..."
          className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <ShoppingCart size={18} className="text-indigo-500" />
          <span className="font-semibold text-gray-800">All Sales</span>
          <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">{filtered.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                {['Invoice', 'Customer', 'Product', 'Warehouse', 'Qty', 'Unit Price', 'Total', 'Date', 'Actions'].map(h => (
                  <th key={h} className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${h === 'Actions' ? 'text-right' : ''}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {salesLoading && (
                <tr><td colSpan={9} className="px-6 py-12 text-center text-gray-400">Loading sales...</td></tr>
              )}
              {!salesLoading && filtered.length === 0 && (
                <tr><td colSpan={9} className="px-6 py-12 text-center text-gray-400">No sales found.</td></tr>
              )}
              {!salesLoading && filtered.map(item => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs text-indigo-600 font-semibold">{item.invoiceNo}</td>
                  <td className="px-6 py-4 font-medium text-gray-800">{item.customer?.name || '—'}</td>
                  <td className="px-6 py-4 text-gray-500">{item.product?.name || '—'}</td>
                  <td className="px-6 py-4 text-gray-500">{item.warehouse?.name || '—'}</td>
                  <td className="px-6 py-4 text-gray-700">{item.qty}</td>
                  <td className="px-6 py-4 text-gray-700">ETB {Number(item.unitPrice).toFixed(2)}</td>
                  <td className="px-6 py-4 font-semibold text-gray-800">ETB {Number(item.total).toFixed(2)}</td>
                  <td className="px-6 py-4 text-gray-500">{item.date}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => navigate(`/sales/${item.id}`)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Eye size={15} /></button>
                      <button onClick={() => navigate(`/sales/edit/${item.id}`)} className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"><Pencil size={15} /></button>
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
