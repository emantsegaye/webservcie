import { Menu, Bell, User, LogOut, UserCircle } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

const titles = {
  '/dashboard': 'Dashboard',
  '/categories': 'Categories',
  '/categories/create': 'Create Category',
  '/suppliers': 'Suppliers',
  '/suppliers/create': 'Create Supplier',
  '/warehouses': 'Warehouses',
  '/warehouses/create': 'Create Warehouse',
  '/products': 'Products',
  '/purchases': 'Purchases',
  '/purchases/create': 'New Purchase',
  '/customers': 'Customers',
  '/customers/create': 'Create Customer',
  '/sales': 'Sales',
  '/sales/create': 'New Sale',
  '/users': 'Users',
  '/users/create': 'Create User',
  '/roles': 'Roles',
  '/roles/create': 'Create Role',
  '/profile': 'My Profile',
}

function getTitle(pathname) {
  if (titles[pathname]) return titles[pathname]
  if (pathname.includes('/edit/')) {
    if (pathname.startsWith('/categories')) return 'Edit Category'
    if (pathname.startsWith('/suppliers')) return 'Edit Supplier'
    if (pathname.startsWith('/warehouses')) return 'Edit Warehouse'
    if (pathname.startsWith('/purchases')) return 'Edit Purchase'
    if (pathname.startsWith('/customers')) return 'Edit Customer'
    if (pathname.startsWith('/sales')) return 'Edit Sale'
    if (pathname.startsWith('/users')) return 'Edit User'
    if (pathname.startsWith('/roles')) return 'Edit Role'
  }
  return 'Admin Panel'
}

export default function Header({ onMenuClick }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <Menu size={20} />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        <div className="relative pl-3 border-l border-gray-200" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(prev => !prev)}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
              <User size={16} className="text-indigo-600" />
            </div>
            <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.name || 'User'}</span>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1">
              <button
                onClick={() => { setDropdownOpen(false); navigate('/profile') }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <UserCircle size={16} />
                My Profile
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
