import { X } from 'lucide-react'

export default function DetailDrawer({ open, onClose, title, icon: Icon, iconBg = 'bg-indigo-50', iconColor = 'text-indigo-600', children }) {
  if (!open) return null
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-md z-50 bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className={`w-9 h-9 ${iconBg} rounded-xl flex items-center justify-center`}>
                <Icon size={18} className={iconColor} />
              </div>
            )}
            <h2 className="text-base font-semibold text-gray-800">{title}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
            <X size={18} />
          </button>
        </div>
        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {children}
        </div>
      </div>
    </>
  )
}

export function DetailRow({ label, value, badge, badgeColor }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 flex-shrink-0 w-32">{label}</span>
      {badge ? (
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${badgeColor}`}>{value}</span>
      ) : (
        <span className="text-sm font-medium text-gray-800 text-right">{value || '—'}</span>
      )}
    </div>
  )
}

export function DetailSection({ title, children }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{title}</p>
      {children}
    </div>
  )
}
