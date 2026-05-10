import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Users, Mail } from 'lucide-react'
import { useData } from '../../context/DataContext'

function Field({ label, value }) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500 w-36 flex-shrink-0">{label}</span>
      <span className="text-sm font-medium text-gray-800 text-right">{value || '—'}</span>
    </div>
  )
}

export default function CustomerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { customers, customersLoading } = useData()
  const item = customers.find(c => c.id === Number(id))

  if (customersLoading) return (
    <div className="flex items-center justify-center py-24 text-gray-400 text-sm">Loading...</div>
  )

  if (!item) return (
    <div className="flex flex-col items-center justify-center py-24 text-gray-400">
      <Users size={40} className="mb-3 opacity-30" />
      <p className="text-sm">Customer not found.</p>
      <button onClick={() => navigate('/customers')} className="mt-4 text-sm text-indigo-600 hover:underline">Back to Customers</button>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/customers')} className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all">
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-base">
              {item.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{item.name}</h2>
              <p className="text-sm text-gray-500 mt-0.5">{item.email}</p>
            </div>
          </div>
        </div>
        <button onClick={() => navigate(`/customers/edit/${item.id}`)}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
          <Pencil size={15} /> Edit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center"><Users size={15} className="text-indigo-600" /></div>
            <p className="font-semibold text-gray-800 text-sm">Personal Info</p>
          </div>
          <div className="px-6 py-2">
            <Field label="Full Name" value={item.name} />
            <Field label="Gender" value={item.gender} />
            <div className="flex items-center justify-between py-3.5 border-b border-gray-100 last:border-0">
              <span className="text-sm text-gray-500 w-36">Status</span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${item.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                {item.status}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center"><Mail size={15} className="text-blue-600" /></div>
            <p className="font-semibold text-gray-800 text-sm">Contact Details</p>
          </div>
          <div className="px-6 py-2">
            <Field label="Email" value={item.email} />
            <Field label="Phone" value={item.phone} />
            <Field label="Address" value={item.address} />
          </div>
        </div>
      </div>
    </div>
  )
}
