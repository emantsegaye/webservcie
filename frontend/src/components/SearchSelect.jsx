import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Search, Check } from 'lucide-react'

export default function SearchSelect({ value, onChange, options, rawOptions, placeholder = 'Select...', icon: Icon }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef(null)
  const inputRef = useRef(null)

  // If rawOptions provided, options are display labels and rawOptions are the actual values
  const hasRaw = Array.isArray(rawOptions) && rawOptions.length === options.length

  // Find display label for current value
  const displayValue = hasRaw
    ? (() => { const idx = rawOptions.indexOf(value); return idx >= 0 ? options[idx] : value })()
    : value

  const filtered = options.filter(o =>
    o.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus()
      setQuery('')
    }
  }, [open])

  function select(opt, idx) {
    const emitted = hasRaw ? rawOptions[idx] : opt
    onChange(emitted)
    setOpen(false)
    setQuery('')
  }

  return (
    <div ref={ref} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-2 pl-10 pr-4 py-3 text-sm border border-gray-200 hover:border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white transition-all text-left"
      >
        {Icon && (
          <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        )}
        <span className={`flex-1 truncate ${value ? 'text-gray-800' : 'text-gray-400'}`}>
          {displayValue || placeholder}
        </span>
        <ChevronDown size={15} className={`text-gray-400 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown — opens downward, aligned to trigger */}
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1.5 z-50 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
          <div className="p-2 border-b border-gray-100">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search..."
                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>
          <ul className="max-h-48 overflow-y-auto py-1">
            {filtered.length === 0 && (
              <li className="px-4 py-3 text-sm text-gray-400 text-center">No results found</li>
            )}
            {filtered.map((opt, i) => {
              const rawVal = hasRaw ? rawOptions[options.indexOf(opt)] : opt
              return (
              <li key={opt}>
                <button
                  type="button"
                  onClick={() => select(opt, options.indexOf(opt))}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-colors
                    ${value === rawVal ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  <span>{opt}</span>
                  {value === rawVal && <Check size={14} className="text-indigo-600 flex-shrink-0" />}
                </button>
              </li>
            )})}
          </ul>
        </div>
      )}
    </div>
  )
}
