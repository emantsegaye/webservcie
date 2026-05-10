import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Tag, FileText } from 'lucide-react'
import { useData } from '../../context/DataContext'

export default function CategoryForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { categories, addCategory, updateCategory } = useData()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({ name: '', description: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState(null)

  useEffect(() => {
    if (isEdit) {
      const item = categories.find(c => c.id === Number(id))
      if (item) setForm({ name: item.name, description: item.description || '' })
    }
  }, [id, categories, isEdit])

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Category name is required'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length) { setErrors(e2); return }
    setSubmitting(true)
    setApiError(null)
    try {
      if (isEdit) await updateCategory(Number(id), form)
      else await addCategory(form)
      navigate('/categories')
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/categories')}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 hover:border-gray-300 transition-all">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{isEdit ? 'Edit Category' : 'Create Category'}</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {isEdit ? 'Update the category details below' : 'Fill in the details to add a new category'}
            </p>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={submitting}
          className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl transition-all shadow-sm bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 disabled:opacity-60">
          <Save size={16} />
          {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Category'}
        </button>
      </div>

      {apiError && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">⚠ {apiError}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
              <Tag size={16} className="text-indigo-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">Category Details</p>
              <p className="text-xs text-gray-400">Basic information about this category</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Tag size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.name} onChange={e => set('name', e.target.value)}
                  placeholder="e.g. Electronics, Furniture, Stationery..." className={ic('name')} />
              </div>
              {errors.name && <p className="text-xs text-red-500 mt-1.5">⚠ {errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <div className="relative">
                <FileText size={16} className="absolute left-3.5 top-3.5 text-gray-400" />
                <textarea value={form.description} onChange={e => set('description', e.target.value)}
                  placeholder="Describe what products belong to this category..." rows={4}
                  className="w-full pl-10 pr-4 py-3 text-sm border border-gray-200 hover:border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all" />
              </div>
              <p className="text-xs text-gray-400 mt-1.5">{form.description.length} characters</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
