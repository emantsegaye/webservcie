import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const API = 'https://localhost:8080/api'

export const allPermissions = [
  'view_dashboard', 'manage_products', 'manage_categories', 'manage_suppliers',
  'manage_warehouses', 'manage_customers', 'manage_sales', 'manage_purchases',
  'manage_users', 'manage_roles', 'manage_permissions',
]

async function parseError(res) {
  const text = await res.text()
  try {
    const json = JSON.parse(text)
    return json.message || text
  } catch {
    return text || `Request failed with status ${res.status}`
  }
}

// Helper: backend now returns Page<T>, extract the content array
function extractContent(data) {
  return Array.isArray(data) ? data : (data?.content ?? [])
}

const DataContext = createContext(null)

export function DataProvider({ children }) {

  // --- Categories ---
  const [categories, setCategories] = useState([])
  const [categoriesLoading, setCategoriesLoading] = useState(false)
  const [categoriesError, setCategoriesError] = useState(null)

  const fetchCategories = useCallback(async () => {
    setCategoriesLoading(true); setCategoriesError(null)
    try {
      const res = await fetch(`${API}/categories?size=1000`)
      if (!res.ok) throw new Error('Failed to fetch categories')
      setCategories(extractContent(await res.json()))
    } catch (err) { setCategoriesError(err.message) }
    finally { setCategoriesLoading(false) }
  }, [])
  useEffect(() => { fetchCategories() }, [fetchCategories])

  const addCategory = async (data) => {
    const res = await fetch(`${API}/categories`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const created = await res.json()
    setCategories(p => [...p, created])
    return created
  }
  const updateCategory = async (id, data) => {
    const res = await fetch(`${API}/categories/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const updated = await res.json()
    setCategories(p => p.map(c => c.id === id ? updated : c))
    return updated
  }
  const deleteCategory = async (id) => {
    const res = await fetch(`${API}/categories/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(await parseError(res))
    setCategories(p => p.filter(c => c.id !== id))
  }

  // --- Products ---
  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(false)
  const [productsError, setProductsError] = useState(null)

  const fetchProducts = useCallback(async () => {
    setProductsLoading(true); setProductsError(null)
    try {
      const res = await fetch(`${API}/products?size=1000`)
      if (!res.ok) throw new Error('Failed to fetch products')
      setProducts(extractContent(await res.json()))
    } catch (err) { setProductsError(err.message) }
    finally { setProductsLoading(false) }
  }, [])
  useEffect(() => { fetchProducts() }, [fetchProducts])

  const addProduct = async (data) => {
    const res = await fetch(`${API}/products`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const created = await res.json()
    setProducts(p => [...p, created])
    return created
  }
  const updateProduct = async (id, data) => {
    const res = await fetch(`${API}/products/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const updated = await res.json()
    setProducts(p => p.map(pr => pr.id === id ? updated : pr))
    return updated
  }
  const deleteProduct = async (id) => {
    const res = await fetch(`${API}/products/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(await parseError(res))
    setProducts(p => p.filter(pr => pr.id !== id))
  }

  // --- Suppliers ---
  const [suppliers, setSuppliers] = useState([])
  const [suppliersLoading, setSuppliersLoading] = useState(false)
  const [suppliersError, setSuppliersError] = useState(null)

  const fetchSuppliers = useCallback(async () => {
    setSuppliersLoading(true); setSuppliersError(null)
    try {
      const res = await fetch(`${API}/suppliers?size=1000`)
      if (!res.ok) throw new Error('Failed to fetch suppliers')
      setSuppliers(extractContent(await res.json()))
    } catch (err) { setSuppliersError(err.message) }
    finally { setSuppliersLoading(false) }
  }, [])
  useEffect(() => { fetchSuppliers() }, [fetchSuppliers])

  const addSupplier = async (data) => {
    const res = await fetch(`${API}/suppliers`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const created = await res.json()
    setSuppliers(p => [...p, created])
    return created
  }
  const updateSupplier = async (id, data) => {
    const res = await fetch(`${API}/suppliers/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const updated = await res.json()
    setSuppliers(p => p.map(s => s.id === id ? updated : s))
    return updated
  }
  const deleteSupplier = async (id) => {
    const res = await fetch(`${API}/suppliers/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(await parseError(res))
    setSuppliers(p => p.filter(s => s.id !== id))
  }

  // --- Warehouses ---
  const [warehouses, setWarehouses] = useState([])
  const [warehousesLoading, setWarehousesLoading] = useState(false)
  const [warehousesError, setWarehousesError] = useState(null)

  const fetchWarehouses = useCallback(async () => {
    setWarehousesLoading(true); setWarehousesError(null)
    try {
      const res = await fetch(`${API}/warehouses?size=1000`)
      if (!res.ok) throw new Error('Failed to fetch warehouses')
      setWarehouses(extractContent(await res.json()))
    } catch (err) { setWarehousesError(err.message) }
    finally { setWarehousesLoading(false) }
  }, [])
  useEffect(() => { fetchWarehouses() }, [fetchWarehouses])

  const addWarehouse = async (data) => {
    const res = await fetch(`${API}/warehouses`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const created = await res.json()
    setWarehouses(p => [...p, created])
    return created
  }
  const updateWarehouse = async (id, data) => {
    const res = await fetch(`${API}/warehouses/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const updated = await res.json()
    setWarehouses(p => p.map(w => w.id === id ? updated : w))
    return updated
  }
  const deleteWarehouse = async (id) => {
    const res = await fetch(`${API}/warehouses/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(await parseError(res))
    setWarehouses(p => p.filter(w => w.id !== id))
  }

  // --- Purchases ---
  const [purchases, setPurchases] = useState([])
  const [purchasesLoading, setPurchasesLoading] = useState(false)
  const [purchasesError, setPurchasesError] = useState(null)

  const fetchPurchases = useCallback(async () => {
    setPurchasesLoading(true); setPurchasesError(null)
    try {
      const res = await fetch(`${API}/purchases?size=1000`)
      if (!res.ok) throw new Error('Failed to fetch purchases')
      setPurchases(extractContent(await res.json()))
    } catch (err) { setPurchasesError(err.message) }
    finally { setPurchasesLoading(false) }
  }, [])
  useEffect(() => { fetchPurchases() }, [fetchPurchases])

  const addPurchase = async (data) => {
    const res = await fetch(`${API}/purchases`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const created = await res.json()
    setPurchases(p => [...p, created])
    return created
  }
  const updatePurchase = async (id, data) => {
    const res = await fetch(`${API}/purchases/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const updated = await res.json()
    setPurchases(p => p.map(pr => pr.id === id ? updated : pr))
    return updated
  }
  const deletePurchase = async (id) => {
    const res = await fetch(`${API}/purchases/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(await parseError(res))
    setPurchases(p => p.filter(pr => pr.id !== id))
  }

  // --- Customers ---
  const [customers, setCustomers] = useState([])
  const [customersLoading, setCustomersLoading] = useState(false)
  const [customersError, setCustomersError] = useState(null)

  const fetchCustomers = useCallback(async () => {
    setCustomersLoading(true); setCustomersError(null)
    try {
      const res = await fetch(`${API}/customers?size=1000`)
      if (!res.ok) throw new Error('Failed to fetch customers')
      setCustomers(extractContent(await res.json()))
    } catch (err) { setCustomersError(err.message) }
    finally { setCustomersLoading(false) }
  }, [])
  useEffect(() => { fetchCustomers() }, [fetchCustomers])

  const addCustomer = async (data) => {
    const res = await fetch(`${API}/customers`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const created = await res.json()
    setCustomers(p => [...p, created])
    return created
  }
  const updateCustomer = async (id, data) => {
    const res = await fetch(`${API}/customers/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const updated = await res.json()
    setCustomers(p => p.map(c => c.id === id ? updated : c))
    return updated
  }
  const deleteCustomer = async (id) => {
    const res = await fetch(`${API}/customers/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(await parseError(res))
    setCustomers(p => p.filter(c => c.id !== id))
  }

  // --- Sales ---
  const [sales, setSales] = useState([])
  const [salesLoading, setSalesLoading] = useState(false)
  const [salesError, setSalesError] = useState(null)

  const fetchSales = useCallback(async () => {
    setSalesLoading(true); setSalesError(null)
    try {
      const res = await fetch(`${API}/sales?size=1000`)
      if (!res.ok) throw new Error('Failed to fetch sales')
      setSales(extractContent(await res.json()))
    } catch (err) { setSalesError(err.message) }
    finally { setSalesLoading(false) }
  }, [])
  useEffect(() => { fetchSales() }, [fetchSales])

  const addSale = async (data) => {
    const res = await fetch(`${API}/sales`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const created = await res.json()
    setSales(p => [...p, created])
    return created
  }
  const updateSale = async (id, data) => {
    const res = await fetch(`${API}/sales/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const updated = await res.json()
    setSales(p => p.map(s => s.id === id ? updated : s))
    return updated
  }
  const deleteSale = async (id) => {
    const res = await fetch(`${API}/sales/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(await parseError(res))
    setSales(p => p.filter(s => s.id !== id))
  }

  // --- Roles ---
  const [roles, setRoles] = useState([])
  const [rolesLoading, setRolesLoading] = useState(false)
  const [rolesError, setRolesError] = useState(null)

  const fetchRoles = useCallback(async () => {
    setRolesLoading(true); setRolesError(null)
    try {
      const res = await fetch(`${API}/roles?size=1000`)
      if (!res.ok) throw new Error('Failed to fetch roles')
      setRoles(extractContent(await res.json()))
    } catch (err) { setRolesError(err.message) }
    finally { setRolesLoading(false) }
  }, [])
  useEffect(() => { fetchRoles() }, [fetchRoles])

  const addRole = async (data) => {
    const res = await fetch(`${API}/roles`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const created = await res.json()
    setRoles(p => [...p, created])
    return created
  }
  const updateRole = async (id, data) => {
    const res = await fetch(`${API}/roles/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const updated = await res.json()
    setRoles(p => p.map(r => r.id === id ? updated : r))
    return updated
  }
  const deleteRole = async (id) => {
    const res = await fetch(`${API}/roles/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(await parseError(res))
    setRoles(p => p.filter(r => r.id !== id))
  }

  // --- Users ---
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [usersError, setUsersError] = useState(null)

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true); setUsersError(null)
    try {
      const res = await fetch(`${API}/users?size=1000`)
      if (!res.ok) throw new Error('Failed to fetch users')
      setUsers(extractContent(await res.json()))
    } catch (err) { setUsersError(err.message) }
    finally { setUsersLoading(false) }
  }, [])
  useEffect(() => { fetchUsers() }, [fetchUsers])

  const addUser = async (data) => {
    const res = await fetch(`${API}/users`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const created = await res.json()
    setUsers(p => [...p, created])
    return created
  }
  const updateUser = async (id, data) => {
    const res = await fetch(`${API}/users/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (!res.ok) throw new Error(await parseError(res))
    const updated = await res.json()
    setUsers(p => p.map(u => u.id === id ? updated : u))
    return updated
  }
  const deleteUser = async (id) => {
    const res = await fetch(`${API}/users/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(await parseError(res))
    setUsers(p => p.filter(u => u.id !== id))
  }

  return (
    <DataContext.Provider value={{
      categories, categoriesLoading, categoriesError, addCategory, updateCategory, deleteCategory,
      products, productsLoading, productsError, addProduct, updateProduct, deleteProduct,
      suppliers, suppliersLoading, suppliersError, addSupplier, updateSupplier, deleteSupplier,
      warehouses, warehousesLoading, warehousesError, addWarehouse, updateWarehouse, deleteWarehouse,
      purchases, purchasesLoading, purchasesError, addPurchase, updatePurchase, deletePurchase,
      customers, customersLoading, customersError, addCustomer, updateCustomer, deleteCustomer,
      sales, salesLoading, salesError, addSale, updateSale, deleteSale,
      roles, rolesLoading, rolesError, addRole, updateRole, deleteRole,
      users, usersLoading, usersError, addUser, updateUser, deleteUser,
    }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  return useContext(DataContext)
}
