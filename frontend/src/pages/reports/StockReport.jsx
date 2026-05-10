import { useState, useMemo, useEffect } from 'react'
import { useData } from '../../context/DataContext'
import { Package, Warehouse, Search, Filter, RefreshCw } from 'lucide-react'

const API = 'https://localhost:8080/api'

export default function StockReport() {
  const { warehouses } = useData()
  const [stockRows, setStockRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [searchProduct, setSearchProduct] = useState('')
  const [filterWarehouse, setFilterWarehouse] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')

  const fetchStock = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API}/products/stock-report`)
      if (!res.ok) throw new Error('Failed to fetch stock report')
      setStockRows(await res.json())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchStock() }, [])

  const categories = useMemo(() => {
    const cats = new Set(stockRows.map(r => r.categoryName).filter(Boolean))
    return [...cats]
  }, [stockRows])

  const filteredRows = useMemo(() => {
    return stockRows.filter(row => {
      const matchSearch = row.productName.toLowerCase().includes(searchProduct.toLowerCase())
      const matchCat = filterCategory === 'all' || row.categoryName === filterCategory
      return matchSearch && matchCat
    })
  }, [stockRows, searchProduct, filterCategory])

  const visibleWarehouses = filterWarehouse === 'all'
    ? warehouses
    : warehouses.filter(w => w.name === filterWarehouse)

  const getQtyForWarehouse = (row, whName) => {
    const entry = row.warehouseStocks?.find(ws => ws.warehouseName === whName)
    return entry ? entry.qty : 0
  }

  const grandTotal = filteredRows.reduce((s, r) => s + r.totalQty, 0)

  const stockStatus = (qty, minStock = 0) => {
    if (qty === 0) return { label: 'Out of Stock', cls: 'bg-red-100 text-red-700' }
    if (qty <= minStock) return { label: 'Low Stock', cls: 'bg-amber-100 text-amber-700' }
    return { label: 'In Stock', cls: 'bg-emerald-100 text-emerald-700' }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center">
          <Package size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-800">Stock Report</h1>
          <p className="text-sm text-gray-400">Product quantities across all warehouses</p>
        </div>
        <button
          onClick={fetchStock}
          className="ml-auto flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-800 transition-colors"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Total Products</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{filteredRows.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Total Units in Stock</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">{grandTotal.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Warehouses</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{warehouses.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[180px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search product..."
            value={searchProduct}
            onChange={e => setSearchProduct(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={15} className="text-gray-400" />
          <select
            value={filterWarehouse}
            onChange={e => setFilterWarehouse(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            <option value="all">All Warehouses</option>
            {warehouses.map(w => <option key={w.id} value={w.name}>{w.name}</option>)}
          </select>
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <Warehouse size={16} className="text-indigo-500" />
          <h2 className="text-base font-semibold text-gray-800">Stock by Warehouse</h2>
          <span className="ml-auto text-xs text-gray-400">{filteredRows.length} products</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50">Product</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                {visibleWarehouses.map(wh => (
                  <th key={wh.id} className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center whitespace-nowrap">
                    {wh.name}
                  </th>
                ))}
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Total</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={visibleWarehouses.length + 4} className="px-6 py-10 text-center text-gray-400">
                    Loading stock data...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={visibleWarehouses.length + 4} className="px-6 py-10 text-center text-gray-400">
                    No stock data found.
                  </td>
                </tr>
              ) : (
                filteredRows.map(row => {
                  const { label, cls } = stockStatus(row.totalQty, row.minStock)
                  return (
                    <tr key={row.productId} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-800 sticky left-0 bg-white">{row.productName}</td>
                      <td className="px-6 py-4 text-gray-500">{row.categoryName}</td>
                      {visibleWarehouses.map(wh => {
                        const qty = getQtyForWarehouse(row, wh.name)
                        return (
                          <td key={wh.id} className="px-6 py-4 text-center text-gray-700">
                            {qty > 0
                              ? <span className="font-medium">{qty.toLocaleString()}</span>
                              : <span className="text-gray-300">—</span>
                            }
                          </td>
                        )
                      })}
                      <td className="px-6 py-4 text-center font-semibold text-gray-800">{row.totalQty.toLocaleString()}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${cls}`}>{label}</span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
            {!loading && filteredRows.length > 0 && (
              <tfoot>
                <tr className="bg-gray-50 border-t-2 border-gray-200">
                  <td className="px-6 py-3 font-semibold text-gray-700 sticky left-0 bg-gray-50">Total</td>
                  <td className="px-6 py-3" />
                  {visibleWarehouses.map(wh => {
                    const whTotal = filteredRows.reduce((s, r) => s + getQtyForWarehouse(r, wh.name), 0)
                    return (
                      <td key={wh.id} className="px-6 py-3 text-center font-semibold text-indigo-600">
                        {whTotal.toLocaleString()}
                      </td>
                    )
                  })}
                  <td className="px-6 py-3 text-center font-bold text-indigo-700">{grandTotal.toLocaleString()}</td>
                  <td className="px-6 py-3" />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  )
}
