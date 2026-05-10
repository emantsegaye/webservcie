import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, ShoppingCart, User, Package, Hash, Calendar, Warehouse, DollarSign } from 'lucide-react'
import { useData } from '../../context/DataContext'
import SearchSelect from '../../components/SearchSelect'

const API = 'https://localhost:8080/api'

export default function SaleForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { sales, customers, products, warehouses, purchases, addSale, updateSale } = useData()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    customerId: null, productId: null, warehouseId: null,
    qty: '', unitPrice: '',
    date: new Date().toISOString().split('T')[0],
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState(null)
  // warehouseId -> available qty for the selected product
  const [warehouseStock, setWarehouseStock] = useState({})

  useEffect(() => {
    if (isEdit && sales.length > 0) {
      const item = sales.find(s => s.id === Number(id))
      if (item) setForm({
        customerId: item.customer?.id ?? null,
        productId: item.product?.id ?? null,
        warehouseId: item.warehouse?.id ?? null,
        qty: String(item.qty || ''),
        unitPrice: String(item.unitPrice || ''),
        date: item.date || new Date().toISOString().split('T')[0],
      })
    }
  }, [id, sales, isEdit])

  // Fetch warehouse stock whenever the selected product changes
  useEffect(() => {
    if (!form.productId) { setWarehouseStock({}); return }
    fetch(`${API}/sales/stock/${form.productId}`)
      .then(r => r.json())
      .then(data => setWarehouseStock(data))
      .catch(() => setWarehouseStock({}))
  }, [form.productId])

  // When product changes, auto-fill unitPrice from the latest purchase salePrice for that product
  function handleProductChange(name) {
    const p = products.find(p => p.name === name)
    if (!p) { set('productId', null); return }
    // Find the most recent purchase for this product that has a salePrice
    const latestPurchase = [...purchases]
      .filter(pu => pu.product?.id === p.id && pu.salePrice != null)
      .sort((a, b) => new Date(b.date) - new Date(a.date))[0]
    setForm(f => ({
      ...f,
      productId: p.id,
      warehouseId: null, // reset warehouse when product changes
      unitPrice: latestPurchase ? String(latestPurchase.salePrice) : '',
    }))
    setErrors(er => ({ ...er, productId: '', unitPrice: '', warehouseId: '', qty: '' }))
  }

  const selectedCustomer = customers.find(c => c.id === form.customerId) || null
  const selectedProduct = products.find(p => p.id === form.productId) || null
  const selectedWarehouse = warehouses.find(w => w.id === form.warehouseId) || null
  const total = (parseFloat(form.unitPrice) || 0) * (parseInt(form.qty) || 0)

  // Only show warehouses that have this product in stock
  const availableWarehouses = form.productId
    ? warehouses.filter(w => (warehouseStock[w.id] ?? 0) > 0)
    : warehouses

  // Available qty in the currently selected warehouse
  const availableQtyInWarehouse = form.warehouseId ? (warehouseStock[form.warehouseId] ?? 0) : null

  function validate() {
    const e = {}
    if (!form.customerId) e.customerId = 'Customer is required'
    if (!form.productId) e.productId = 'Product is required'
    if (!form.qty || isNaN(form.qty) || Number(form.qty) < 1) e.qty = 'Valid quantity is required'
    else if (availableQtyInWarehouse !== null && Number(form.qty) > availableQtyInWarehouse) {
      e.qty = `Only ${availableQtyInWarehouse} unit${availableQtyInWarehouse !== 1 ? 's' : ''} available in this warehouse`
    }
    if (!form.unitPrice || isNaN(form.unitPrice) || Number(form.unitPrice) < 0) e.unitPrice = 'Valid price is required'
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
        customer: { id: form.customerId },
        product: { id: form.productId },
        warehouse: form.warehouseId ? { id: form.warehouseId } : null,
        qty: parseInt(form.qty),
        unitPrice: parseFloat(form.unitPrice),
        total,
        date: form.date,
      }
      if (isEdit) await updateSale(Number(id), payload)
      else await addSale(payload)
      navigate('/sales')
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

  const ic = 'w-full pl-10 pr-4 py-3 text-sm border border-gray-200 hover:border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => navigate('/sales')}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{isEdit ? 'Edit Sale' : 'New Sale'}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{isEdit ? 'Update sale details' : 'Record a new sales transaction'}</p>
          </div>
        </div>
        <button type="button" onClick={handleSubmit} disabled={submitting}
          className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl transition-all shadow-sm bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 disabled:opacity-60">
          <Save size={16} />
          {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Record Sale'}
        </button>
      </div>

      {apiError && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">⚠ {apiError}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Sale Details */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
              <ShoppingCart size={16} className="text-indigo-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">Sale Details</p>
              <p className="text-xs text-gray-400">Customer, product, warehouse and date</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Customer <span className="text-red-500">*</span>
              </label>
              <SearchSelect
                value={selectedCustomer?.name || ''}
                onChange={name => {
                  const c = customers.find(c => c.name === name)
                  set('customerId', c?.id ?? null)
                }}
                options={customers.map(c => c.name)}
                placeholder="Select customer..."
                icon={User}
              />
              {errors.customerId && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.customerId}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product <span className="text-red-500">*</span>
              </label>
              <SearchSelect
                value={selectedProduct?.name || ''}
                onChange={handleProductChange}
                options={products.map(p => p.name)}
                placeholder="Select product..."
                icon={Package}
              />
              {errors.productId && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.productId}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Warehouse</label>
              <SearchSelect
                value={selectedWarehouse?.name || ''}
                onChange={name => {
                  const w = warehouses.find(w => w.name === name)
                  set('warehouseId', w?.id ?? null)
                  setErrors(er => ({ ...er, qty: '' }))
                }}
                options={availableWarehouses.map(w => {
                  const qty = warehouseStock[w.id] ?? 0
                  return form.productId ? `${w.name} (${qty} in stock)` : w.name
                })}
                rawOptions={availableWarehouses.map(w => w.name)}
                placeholder={form.productId && availableWarehouses.length === 0 ? 'No stock available' : 'Select warehouse...'}
                icon={Warehouse}
              />
              {form.productId && availableWarehouses.length === 0 && (
                <p className="text-xs text-amber-600 mt-1.5">⚠ This product has no stock in any warehouse</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sale Date</label>
              <div className="relative">
                <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.date} onChange={e => set('date', e.target.value)}
                  type="date" className={ic} />
              </div>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
              <DollarSign size={16} className="text-emerald-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">Pricing</p>
              <p className="text-xs text-gray-400">Quantity and sale price — auto-filled from purchase record</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Hash size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.qty} onChange={e => set('qty', e.target.value)}
                  type="number" min="1" placeholder="e.g. 2"
                  className={`${ic} ${errors.qty ? 'border-red-400 bg-red-50' : ''}`} />
              </div>
              {availableQtyInWarehouse !== null && !errors.qty && (
                <p className="text-xs text-gray-400 mt-1.5">
                  {availableQtyInWarehouse} unit{availableQtyInWarehouse !== 1 ? 's' : ''} available in selected warehouse
                </p>
              )}
              {errors.qty && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.qty}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sale Price (ETB) <span className="text-red-500">*</span>
                <span className="text-xs text-gray-400 font-normal ml-1">— auto-filled from purchase</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-semibold">ETB</span>
                <input value={form.unitPrice} onChange={e => set('unitPrice', e.target.value)}
                  type="number" min="0" step="0.01" placeholder="0.00"
                  className={`w-full pl-12 pr-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors.unitPrice ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`} />
              </div>
              {errors.unitPrice && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.unitPrice}</p>}
            </div>
          </div>

          <div className="mx-6 mb-6 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 p-5 flex items-center justify-between text-white">
            <div>
              <p className="text-emerald-200 text-xs font-medium uppercase tracking-wide">Sale Total</p>
              <p className="text-3xl font-bold mt-1">ETB {total.toFixed(2)}</p>
            </div>
            <div className="text-right text-emerald-200 text-sm space-y-0.5">
              <p className="font-medium">{form.qty || 0} units</p>
              <p>× ETB {parseFloat(form.unitPrice || 0).toFixed(2)} each</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
