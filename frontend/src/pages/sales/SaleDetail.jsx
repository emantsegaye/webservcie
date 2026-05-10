import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, ShoppingCart, Hash } from 'lucide-react'
import { useData } from '../../context/DataContext'

function Field({ label, value }) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500 w-36 flex-shrink-0">{label}</span>
      <span className="text-sm font-medium text-gray-800 text-right">{value || '—'}</span>
    </div>
  )
}

export default function SaleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { sales, salesLoading } = useData()
  const item = sales.find(s => s.id === Number(id))

  if (salesLoading) return (
    <div className="flex items-center justify-center py-24 text-gray-400 text-sm">Loading...</div>
  )

  if (!item) return (
    <div className="flex flex-col items-center justify-center py-24 text-gray-400">
      <ShoppingCart size={40} className="mb-3 opacity-30" />
      <p className="text-sm">Sale not found.</p>
      <button onClick={() => navigate('/sales')} className="mt-4 text-sm text-indigo-600 hover:underline">Back to Sales</button>
    </div>
  )

  const total = (item.qty || 0) * (Number(item.unitPrice) || 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/sales')} className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800 font-mono">{item.invoiceNo}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{item.customer?.name || '—'} · {item.date}</p>
          </div>
        </div>
        <button onClick={() => navigate(`/sales/edit/${item.id}`)}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
          <Pencil size={15} /> Edit
        </button>
      </div>

      <div className="bg-emerald-600 rounded-2xl p-6 flex items-center justify-between text-white">
        <div>
          <p className="text-emerald-200 text-sm">Total Amount</p>
          <p className="text-3xl font-bold mt-1">ETB {Number(total).toFixed(2)}</p>
        </div>
        <div className="text-right">
          <p className="text-emerald-200 text-sm">{item.qty} × ETB {Number(item.unitPrice).toFixed(2)}</p>
          <p className="text-emerald-200 text-sm mt-1">{item.product?.name || '—'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center"><ShoppingCart size={15} className="text-indigo-600" /></div>
            <p className="font-semibold text-gray-800 text-sm">Sale Details</p>
          </div>
          <div className="px-6 py-2">
            <div className="flex items-center justify-between py-3.5 border-b border-gray-100">
              <span className="text-sm text-gray-500 w-36">Invoice No</span>
              <span className="text-sm font-mono font-bold text-indigo-600">{item.invoiceNo}</span>
            </div>
            <Field label="Customer" value={item.customer?.name} />
            <Field label="Product" value={item.product?.name} />
            <Field label="Category" value={item.product?.category?.name} />
            <Field label="Warehouse" value={item.warehouse?.name} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center"><Hash size={15} className="text-emerald-600" /></div>
            <p className="font-semibold text-gray-800 text-sm">Pricing</p>
          </div>
          <div className="px-6 py-2">
            <Field label="Quantity" value={String(item.qty)} />
            <Field label="Sale Price (ETB)" value={`ETB ${Number(item.unitPrice).toFixed(2)}`} />
            <Field label="Date" value={item.date} />
            <div className="flex items-center justify-between py-3.5">
              <span className="text-sm text-gray-500">Total</span>
              <span className="text-base font-bold text-emerald-600">ETB {Number(total).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
