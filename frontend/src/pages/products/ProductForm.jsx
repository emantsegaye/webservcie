import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Package, Layers, AlertTriangle } from 'lucide-react'
import { useData } from '../../context/DataContext'
import SearchSelect from '../../components/SearchSelect'

export default function ProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { products, categories, addProduct, updateProduct } = useData()
  const isEdit = Boolean(id)

  // form stores categoryId as a number
  const [form, setForm] = useState({ name: '', categoryId: '', minStock: 0 })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState(null)

  useEffect(() => {
    if (isEdit) {
      const item = products.find(p => p.id === Number(id))
      if (item) setForm({ name: item.name, categoryId: item.category?.id || '', minStock: item.minStock ?? 0 })
    } else if (categories.length) {
      setForm(f => ({ ...f, categoryId: categories[0]?.id || '' }))
    }
  }, [id, products, categories, isEdit])

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Product name is required'
    if (!form.categoryId) e.categoryId = 'Category is required'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length) { setErrors(e2); return }
    setSubmitting(true)
    setApiError(null)
    try {
      const payload = { name: form.name, category: { id: form.categoryId }, minStock: Number(form.minStock) || 0 }
      if (isEdit) await updateProduct(Number(id), payload)
      else await addProduct(payload)
      navigate('/products')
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

  // selected category name for SearchSelect display
  const selectedCategoryName = categories.find(c => c.id === form.categoryId)?.name || ''

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/products')}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{isEdit ? 'Edit Product' : 'Create Product'}</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {isEdit ? 'Update product details' : 'Add a new product to the catalog'}
            </p>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={submitting}
          className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl transition-all shadow-sm bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 disabled:opacity-60">
          <Save size={16} />
          {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
        </button>
      </div>

      {apiError && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">⚠ {apiError}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
              <Package size={16} className="text-indigo-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">Product Details</p>
              <p className="text-xs text-gray-400">Name and category assignment</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Package size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.name} onChange={e => set('name', e.target.value)}
                  placeholder="e.g. Wireless Keyboard" className={ic('name')} />
              </div>
              {errors.name && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <SearchSelect
                value={selectedCategoryName}
                onChange={name => {
                  const cat = categories.find(c => c.name === name)
                  set('categoryId', cat?.id || '')
                }}
                options={categories.map(c => c.name)}
                placeholder="Select category..."
                icon={Layers}
              />
              {errors.categoryId && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.categoryId}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Min Stock Level
              </label>
              <div className="relative">
                <AlertTriangle size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="number" min="0"
                  value={form.minStock}
                  onChange={e => set('minStock', e.target.value)}
                  placeholder="e.g. 10"
                  className="w-full pl-10 pr-4 py-3 text-sm border border-gray-200 rounded-xl hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1.5">Stock below this triggers "Low Stock" status</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
