import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import CategoriesList from './pages/categories/CategoriesList'
import CategoryForm from './pages/categories/CategoryForm'
import CategoryDetail from './pages/categories/CategoryDetail'
import SuppliersList from './pages/suppliers/SuppliersList'
import SupplierForm from './pages/suppliers/SupplierForm'
import SupplierDetail from './pages/suppliers/SupplierDetail'
import WarehousesList from './pages/warehouses/WarehousesList'
import WarehouseForm from './pages/warehouses/WarehouseForm'
import WarehouseDetail from './pages/warehouses/WarehouseDetail'
import ProductsList from './pages/products/ProductsList'
import ProductForm from './pages/products/ProductForm'
import ProductDetail from './pages/products/ProductDetail'
import PurchasesList from './pages/purchases/PurchasesList'
import PurchaseForm from './pages/purchases/PurchaseForm'
import PurchaseDetail from './pages/purchases/PurchaseDetail'
import CustomersList from './pages/customers/CustomersList'
import CustomerForm from './pages/customers/CustomerForm'
import CustomerDetail from './pages/customers/CustomerDetail'
import SalesList from './pages/sales/SalesList'
import SaleForm from './pages/sales/SaleForm'
import SaleDetail from './pages/sales/SaleDetail'
import UsersList from './pages/users/UsersList'
import UserForm from './pages/users/UserForm'
import UserDetail from './pages/users/UserDetail'
import RolesList from './pages/users/RolesList'
import RoleForm from './pages/users/RoleForm'
import RoleDetail from './pages/users/RoleDetail'
import Profile from './pages/Profile'
import Reports from './pages/reports/Reports'
import StockReport from './pages/reports/StockReport'
import Login from './pages/Login'

function PrivateRoute({ children }) {
  const isAuth = localStorage.getItem('isAuthenticated') === 'true'
  return isAuth ? children : <Navigate to="/login" replace />
}

function PermissionRoute({ permission, children }) {
  const { hasPermission } = useAuth()
  return hasPermission(permission) ? children : <Navigate to="/dashboard" replace />
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />

          <Route path="categories" element={<PermissionRoute permission="manage_categories"><CategoriesList /></PermissionRoute>} />
          <Route path="categories/create" element={<PermissionRoute permission="manage_categories"><CategoryForm /></PermissionRoute>} />
          <Route path="categories/edit/:id" element={<PermissionRoute permission="manage_categories"><CategoryForm /></PermissionRoute>} />
          <Route path="categories/:id" element={<PermissionRoute permission="manage_categories"><CategoryDetail /></PermissionRoute>} />

          <Route path="suppliers" element={<PermissionRoute permission="manage_suppliers"><SuppliersList /></PermissionRoute>} />
          <Route path="suppliers/create" element={<PermissionRoute permission="manage_suppliers"><SupplierForm /></PermissionRoute>} />
          <Route path="suppliers/edit/:id" element={<PermissionRoute permission="manage_suppliers"><SupplierForm /></PermissionRoute>} />
          <Route path="suppliers/:id" element={<PermissionRoute permission="manage_suppliers"><SupplierDetail /></PermissionRoute>} />

          <Route path="warehouses" element={<PermissionRoute permission="manage_warehouses"><WarehousesList /></PermissionRoute>} />
          <Route path="warehouses/create" element={<PermissionRoute permission="manage_warehouses"><WarehouseForm /></PermissionRoute>} />
          <Route path="warehouses/edit/:id" element={<PermissionRoute permission="manage_warehouses"><WarehouseForm /></PermissionRoute>} />
          <Route path="warehouses/:id" element={<PermissionRoute permission="manage_warehouses"><WarehouseDetail /></PermissionRoute>} />

          <Route path="products" element={<PermissionRoute permission="manage_products"><ProductsList /></PermissionRoute>} />
          <Route path="products/create" element={<PermissionRoute permission="manage_products"><ProductForm /></PermissionRoute>} />
          <Route path="products/edit/:id" element={<PermissionRoute permission="manage_products"><ProductForm /></PermissionRoute>} />
          <Route path="products/:id" element={<PermissionRoute permission="manage_products"><ProductDetail /></PermissionRoute>} />

          <Route path="purchases" element={<PermissionRoute permission="manage_purchases"><PurchasesList /></PermissionRoute>} />
          <Route path="purchases/create" element={<PermissionRoute permission="manage_purchases"><PurchaseForm /></PermissionRoute>} />
          <Route path="purchases/edit/:id" element={<PermissionRoute permission="manage_purchases"><PurchaseForm /></PermissionRoute>} />
          <Route path="purchases/:id" element={<PermissionRoute permission="manage_purchases"><PurchaseDetail /></PermissionRoute>} />

          <Route path="customers" element={<PermissionRoute permission="manage_customers"><CustomersList /></PermissionRoute>} />
          <Route path="customers/create" element={<PermissionRoute permission="manage_customers"><CustomerForm /></PermissionRoute>} />
          <Route path="customers/edit/:id" element={<PermissionRoute permission="manage_customers"><CustomerForm /></PermissionRoute>} />
          <Route path="customers/:id" element={<PermissionRoute permission="manage_customers"><CustomerDetail /></PermissionRoute>} />

          <Route path="sales" element={<PermissionRoute permission="manage_sales"><SalesList /></PermissionRoute>} />
          <Route path="sales/create" element={<PermissionRoute permission="manage_sales"><SaleForm /></PermissionRoute>} />
          <Route path="sales/edit/:id" element={<PermissionRoute permission="manage_sales"><SaleForm /></PermissionRoute>} />
          <Route path="sales/:id" element={<PermissionRoute permission="manage_sales"><SaleDetail /></PermissionRoute>} />

          <Route path="users" element={<PermissionRoute permission="manage_users"><UsersList /></PermissionRoute>} />
          <Route path="users/create" element={<PermissionRoute permission="manage_users"><UserForm /></PermissionRoute>} />
          <Route path="users/edit/:id" element={<PermissionRoute permission="manage_users"><UserForm /></PermissionRoute>} />
          <Route path="users/:id" element={<PermissionRoute permission="manage_users"><UserDetail /></PermissionRoute>} />

          <Route path="roles" element={<PermissionRoute permission="manage_roles"><RolesList /></PermissionRoute>} />
          <Route path="roles/create" element={<PermissionRoute permission="manage_roles"><RoleForm /></PermissionRoute>} />
          <Route path="roles/edit/:id" element={<PermissionRoute permission="manage_roles"><RoleForm /></PermissionRoute>} />
          <Route path="roles/:id" element={<PermissionRoute permission="manage_roles"><RoleDetail /></PermissionRoute>} />

          <Route path="profile" element={<Profile />} />
          <Route path="reports" element={<PermissionRoute permission="view_dashboard"><Reports /></PermissionRoute>} />
          <Route path="reports/stock" element={<PermissionRoute permission="view_dashboard"><StockReport /></PermissionRoute>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
