import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Tag, Truck, Warehouse, Package,
  ChevronLeft, ChevronRight, ChevronDown, BoxesIcon,
  PlusCircle, List, Users, ShoppingCart, UserCog, Shield, ShoppingBag, BarChart2,
} from 'lucide-react'

const navGroups = [
  {
    label: 'Inventory',
    items: [
      { label: 'Categories', icon: Tag, base: '/categories', permission: 'manage_categories', children: [{ label: 'View All', to: '/categories', icon: List }, { label: 'Create New', to: '/categories/create', icon: PlusCircle }] },
      { label: 'Products', icon: Package, base: '/products', permission: 'manage_products', children: [{ label: 'View All', to: '/products', icon: List }, { label: 'Create New', to: '/products/create', icon: PlusCircle }] },
      { label: 'Suppliers', icon: Truck, base: '/suppliers', permission: 'manage_suppliers', children: [{ label: 'View All', to: '/suppliers', icon: List }, { label: 'Create New', to: '/suppliers/create', icon: PlusCircle }] },
      { label: 'Warehouses', icon: Warehouse, base: '/warehouses', permission: 'manage_warehouses', children: [{ label: 'View All', to: '/warehouses', icon: List }, { label: 'Create New', to: '/warehouses/create', icon: PlusCircle }] },
      { label: 'Purchases', icon: ShoppingBag, base: '/purchases', permission: 'manage_purchases', children: [{ label: 'View All', to: '/purchases', icon: List }, { label: 'New Purchase', to: '/purchases/create', icon: PlusCircle }] },
    ],
  },
  {
    label: 'Sales',
    items: [
      { label: 'Customers', icon: Users, base: '/customers', permission: 'manage_customers', children: [{ label: 'View All', to: '/customers', icon: List }, { label: 'Create New', to: '/customers/create', icon: PlusCircle }] },
      { label: 'Sales', icon: ShoppingCart, base: '/sales', permission: 'manage_sales', children: [{ label: 'View All', to: '/sales', icon: List }, { label: 'New Sale', to: '/sales/create', icon: PlusCircle }] },
    ],
  },
  {
    label: 'User Management',
    items: [
      { label: 'Users', icon: UserCog, base: '/users', permission: 'manage_users', children: [{ label: 'View All', to: '/users', icon: List }, { label: 'Create User', to: '/users/create', icon: PlusCircle }] },
      { label: 'Roles', icon: Shield, base: '/roles', permission: 'manage_roles', children: [{ label: 'View All', to: '/roles', icon: List }, { label: 'Create Role', to: '/roles/create', icon: PlusCircle }] },
    ],
  },
  {
    label: 'Reports',
    items: [
      { label: 'Stock Report', icon: BarChart2, base: '/reports', permission: 'view_dashboard', children: [{ label: 'Stock Report', to: '/reports/stock', icon: Package }] },
    ],
  },
]

export default function Sidebar({ open, setOpen }) {
  const { pathname } = useLocation()
  const { hasPermission } = useAuth()

  const [expanded, setExpanded] = useState(() => {
    const allItems = navGroups.flatMap(g => g.items)
    const active = allItems.find(n => pathname.startsWith(n.base))
    return active ? active.base : null
  })

  function toggle(base) {
    setExpanded(prev => prev === base ? null : base)
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />
      )}
      <aside className={`relative z-30 flex flex-col bg-slate-900 text-white transition-all duration-300 ease-in-out flex-shrink-0 ${open ? 'w-64' : 'w-16'}`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-700 min-h-[64px]">
          <div className="flex-shrink-0 w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
            <BoxesIcon size={18} className="text-white" />
          </div>
          {open && <span className="font-bold text-lg tracking-tight whitespace-nowrap">InvenPro</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 overflow-y-auto space-y-1">
          {/* Dashboard */}
          <NavLink to="/dashboard"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
              ${isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`
            }>
            <LayoutDashboard size={18} className="flex-shrink-0" />
            {open && <span>Dashboard</span>}
          </NavLink>

          {/* Groups */}
          {navGroups.map(group => {
            const visibleItems = group.items.filter(item => hasPermission(item.permission))
            if (visibleItems.length === 0) return null
            return (
              <div key={group.label}>
                {open && (
                  <p className="px-3 pt-4 pb-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">{group.label}</p>
                )}
                {!open && <div className="my-2 border-t border-slate-700/50" />}

                {visibleItems.map(({ label, icon: Icon, base, children }) => {
                  const isActive = pathname.startsWith(base)
                  const isOpen = expanded === base
                  return (
                    <div key={base}>
                      {children.length === 1 ? (
                        <NavLink to={children[0].to}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                            ${isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`
                          }>
                          <Icon size={18} className="flex-shrink-0" />
                          {open && <span className="whitespace-nowrap">{label}</span>}
                        </NavLink>
                      ) : (
                        <>
                          <button onClick={() => { if (open) toggle(base) }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                              ${isActive ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                            <Icon size={18} className="flex-shrink-0" />
                            {open && (
                              <>
                                <span className="flex-1 text-left whitespace-nowrap">{label}</span>
                                <ChevronDown size={15} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                              </>
                            )}
                          </button>
                          {open && isOpen && (
                            <div className="mt-1 ml-4 pl-3 border-l border-slate-700 space-y-1">
                              {children.map(({ label: cLabel, to, icon: CIcon }) => (
                                <NavLink key={to} to={to} end
                                  className={({ isActive }) =>
                                    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all
                                    ${isActive ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`
                                  }>
                                  <CIcon size={14} className="flex-shrink-0" />
                                  <span>{cLabel}</span>
                                </NavLink>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </nav>

        {/* Toggle */}
        <button onClick={() => setOpen(!open)}
          className="flex items-center justify-center w-full py-4 border-t border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
          {open ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </aside>
    </>
  )
}
