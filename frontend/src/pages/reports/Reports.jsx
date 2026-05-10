import { NavLink } from 'react-router-dom'
import { BarChart2, Package } from 'lucide-react'

const reportLinks = [
  {
    to: '/reports/stock',
    icon: Package,
    color: 'bg-indigo-500',
    title: 'Stock Report',
    description: 'View product quantities across all warehouses',
  },
]

export default function Reports() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-violet-500 rounded-xl flex items-center justify-center">
          <BarChart2 size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-800">Reports & Analysis</h1>
          <p className="text-sm text-gray-400">Select a report to view</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {reportLinks.map(({ to, icon: Icon, color, title, description }) => (
          <NavLink
            key={to}
            to={to}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-indigo-200 transition-all flex items-start gap-4 group"
          >
            <div className={`w-11 h-11 ${color} rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform`}>
              <Icon size={20} className="text-white" />
            </div>
            <div>
              <p className="font-semibold text-gray-800">{title}</p>
              <p className="text-sm text-gray-400 mt-0.5">{description}</p>
            </div>
          </NavLink>
        ))}
      </div>
    </div>
  )
}
