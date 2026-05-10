import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Package, Truck, Warehouse, Hash, Calendar, DollarSign } from 'lucide-react'
import { useData } from '../../context/DataContext'
import SearchSelect from '../../components/SearchSelect'

export default function PurchaseForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { purchases, products, suppliers, warehouses, addPurchase, updatePurchase } = useData()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    productId: null,
    supplierId: null,
    warehouseId: null,
    qty: '',
    unitPrice: '',
    salePrice: '',
    date: new Date().toISOString().split('T')[0],
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState(null)

  useEffect(() => {
    if (isEdit && purchases.length > 0) {
      const item = purchases.find(p => p.id === Number(id))
      if (item) {
        setForm({
          productId: item.product?.id ?? null,
          supplierId: item.supplier?.id ?? null,
          warehouseId: item.warehouse?.id ?? null,
          qty: String(item.qty || ''),
          unitPrice: String(item.unitPrice || ''),
          salePrice: String(item.salePrice || ''),
          date: item.date || new Date().toISOString().split('T')[0],
        })
      }
    }
  }, [id, purchases, isEdit])

  const selectedProduct = products.find(p => p.id === form.productId) || null
  const selectedSupplier = suppliers.find(s => s.id === form.supplierId) || null
  const selectedWarehouse = warehouses.find(w => w.id === form.warehouseId) || null
  const total = (parseFloat(form.unitPrice) || 0) * (parseInt(form.qty) || 0)

  function validate() {
    const e = {}
    if (!form.productId) e.productId = 'Product is required'
    if (!form.qty || isNaN(form.qty) || Number(form.qty) < 1) e.qty = 'Valid quantity is required'
    if (!form.unitPrice || isNaN(form.unitPrice) || Number(form.unitPrice) < 0) e.unitPrice = 'Valid unit price is required'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length) { setErrors(e2); return }
    setSubmitting(true)
    setApiError(null)
    try {
      const payload = {
        product: { id: form.productId },
        supplier: form.supplierId ? { id: form.supplierId } : null,
        warehouse: form.warehouseId ? { id: form.warehouseId } : null,
        qty: parseInt(form.qty),
        unitPrice: parseFloat(form.unitPrice),
        salePrice: form.salePrice ? parseFloat(form.salePrice) : null,
        total,
        date: form.date,
      }
      if (isEdit) await updatePurchase(Number(id), payload)
      else await addPurchase(payload)
      navigate('/purchases')
    } catch (err) {
      setApiError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  function set(field, val) {
    setForm(f => ({ ...f, [field]: val }))
    setErrors(er => ({ ...er, [field]: '' }))
  }

  const ic = (field) =>
    `w-full pl-10 pr-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => navigate('/purchases')}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{isEdit ? 'Edit Purchase' : 'New Purchase'}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{isEdit ? 'Update purchase order' : 'Record a new purchase order'}</p>
          </div>
        </div>
        <button type="button" onClick={handleSubmit} disabled={submitting}
          className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl transition-all shadow-sm bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 disabled:opacity-60">
          <Save size={16} />
          {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Purchase'}
        </button>
      </div>

      {apiError && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">⚠ {apiError}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Product */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
              <Package size={16} className="text-indigo-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">Product</p>
              <p className="text-xs text-gray-400">Select the product being purchased</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Product <span className="text-red-500">*</span>
              </label>
              <SearchSelect
                value={selectedProduct?.name || ''}
                onChange={name => {
                  const p = products.find(p => p.name === name)
                  set('productId', p?.id ?? null)
                }}
                options={products.map(p => p.name)}
                placeholder="Search and select product..."
                icon={Package}
              />
              {errors.productId && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.productId}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-600 h-[46px]">
                <span className="text-gray-400 text-xs font-medium uppercase tracking-wide">Auto</span>
                <span className="font-medium text-gray-700">{selectedProduct?.category?.name || '—'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Supplier & Warehouse */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
              <Truck size={16} className="text-amber-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">Supplier & Warehouse</p>
              <p className="text-xs text-gray-400">Where this purchase comes from and goes to</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Supplier</label>
              <SearchSelect
                value={selectedSupplier?.name || ''}
                onChange={name => {
                  const s = suppliers.find(s => s.name === name)
                  set('supplierId', s?.id ?? null)
                }}
                options={suppliers.map(s => s.name)}
                placeholder="Select supplier..."
                icon={Truck}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Warehouse</label>
              <SearchSelect
                value={selectedWarehouse?.name || ''}
                onChange={name => {
                  const w = warehouses.find(w => w.name === name)
                  set('warehouseId', w?.id ?? null)
                }}
                options={warehouses.map(w => w.name)}
                placeholder="Select warehouse..."
                icon={Warehouse}
              />
            </div>
          </div>
        </div>

        {/* Quantity & Pricing */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
              <DollarSign size={16} className="text-emerald-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">Quantity & Pricing</p>
              <p className="text-xs text-gray-400">Units, price per unit and purchase date</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Hash size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.qty} onChange={e => set('qty', e.target.value)}
                  type="number" min="1" placeholder="e.g. 100" className={ic('qty')} />
              </div>
              {errors.qty && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.qty}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Buy Price (ETB) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-semibold">ETB</span>
                <input value={form.unitPrice} onChange={e => set('unitPrice', e.target.value)}
                  type="number" min="0" step="0.01" placeholder="0.00"
                  className={`w-full pl-12 pr-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors.unitPrice ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`} />
              </div>
              {errors.unitPrice && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.unitPrice}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sale Price (ETB)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-semibold">ETB</span>
                <input value={form.salePrice} onChange={e => set('salePrice', e.target.value)}
                  type="number" min="0" step="0.01" placeholder="0.00"
                  className="w-full pl-12 pr-4 py-3 text-sm border border-gray-200 hover:border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Purchase Date</label>
              <div className="relative">
                <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.date} onChange={e => set('date', e.target.value)}
                  type="date" className={ic('date')} />
              </div>
            </div>
          </div>

          {/* Total */}
          <div className="mx-6 mb-6 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 p-5 flex items-center justify-between text-white">
            <div>
              <p className="text-indigo-200 text-xs font-medium uppercase tracking-wide">Order Total (Buy)</p>
              <p className="text-3xl font-bold mt-1">ETB {total.toFixed(2)}</p>
            </div>
            <div className="text-right text-indigo-200 text-sm space-y-0.5">
              <p className="font-medium">{form.qty || 0} units × ETB {parseFloat(form.unitPrice || 0).toFixed(2)}</p>
              {form.salePrice && <p>Sale: ETB {(parseFloat(form.salePrice) * (parseInt(form.qty) || 0)).toFixed(2)}</p>}
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
