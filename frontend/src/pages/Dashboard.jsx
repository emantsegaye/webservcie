import { useEffect, useState } from 'react'
import { Package, Tag, Truck, Warehouse, TrendingUp, ShoppingCart, AlertCircle } from 'lucide-react'

const API = 'https://localhost:8080/api'

const statusStyle = {
  'In Stock': 'bg-emerald-100 text-emerald-700',
  'Low Stock': 'bg-amber-100 text-amber-700',
  'Out of Stock': 'bg-red-100 text-red-700',
}

function getStockStatus(qty, minStock = 0) {
  if (!qty || qty === 0) return 'Out of Stock'
  if (qty <= minStock) return 'Low Stock'
  return 'In Stock'
}

// Sum qty per product from purchases
function buildProductPurchases(purchases) {
  const map = {}
  purchases.forEach(p => {
    const name = p.product?.name || 'Unknown'
    map[name] = (map[name] || 0) + (p.qty || 0)
  })
  return Object.entries(map)
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 7)
}

// Sum qty per product from sales
function buildProductSales(sales) {
  const map = {}
  sales.forEach(s => {
    const name = s.product?.name || 'Unknown'
    map[name] = (map[name] || 0) + (s.qty || 0)
  })
  return Object.entries(map)
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 7)
}

// ── SVG Bar Chart ──────────────────────────────────────────────
function BarChart({ data, valueKey = 'qty', color = '#6366f1', height = 200 }) {
  if (!data.length) return <Empty />
  const W = 500, H = height
  const PAD = { top: 16, right: 12, bottom: 44, left: 40 }
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const maxVal = Math.max(...data.map(d => d[valueKey] || 0), 1)
  const barW = Math.max(8, Math.floor(innerW / data.length) - 8)
  const step = innerW / data.length

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height }}>
      {/* Y grid */}
      {[0, 0.25, 0.5, 0.75, 1].map(t => {
        const yy = PAD.top + innerH - t * innerH
        return (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={yy} y2={yy} stroke="#f3f4f6" strokeWidth="1" />
            <text x={PAD.left - 5} y={yy + 4} textAnchor="end" fontSize="10" fill="#9ca3af">
              {Math.round(maxVal * t)}
            </text>
          </g>
        )
      })}
      {/* Bars */}
      {data.map((d, i) => {
        const bh = Math.max(2, ((d[valueKey] || 0) / maxVal) * innerH)
        const cx = PAD.left + i * step + step / 2
        const bx = cx - barW / 2
        const by = PAD.top + innerH - bh
        const label = d.name?.length > 9 ? d.name.slice(0, 8) + '…' : d.name
        return (
          <g key={i}>
            <rect x={bx} y={by} width={barW} height={bh} fill={color} rx="3" opacity="0.9" />
            <text x={cx} y={H - 6} textAnchor="middle" fontSize="9" fill="#6b7280">{label}</text>
          </g>
        )
      })}
    </svg>
  )
}

function Empty() {
  return <div className="flex items-center justify-center h-48 text-gray-300 text-sm">No data yet</div>
}

// ── Dashboard ──────────────────────────────────────────────────
export default function Dashboard() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [sales, setSales] = useState([])
  const [purchases, setPurchases] = useState([])
  const [stockRows, setStockRows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAll() {
      const extract = d => Array.isArray(d) ? d : (d?.content ?? [])
      try {
        const [p, c, s, w, sa, pu, sr] = await Promise.all([
          fetch(`${API}/products?size=1000`).then(r => r.ok ? r.json() : []),
          fetch(`${API}/categories?size=1000`).then(r => r.ok ? r.json() : []),
          fetch(`${API}/suppliers?size=1000`).then(r => r.ok ? r.json() : []),
          fetch(`${API}/warehouses?size=1000`).then(r => r.ok ? r.json() : []),
          fetch(`${API}/sales?size=1000`).then(r => r.ok ? r.json() : []),
          fetch(`${API}/purchases?size=1000`).then(r => r.ok ? r.json() : []),
          fetch(`${API}/products/stock-report`).then(r => r.ok ? r.json() : []),
        ])
        setProducts(extract(p)); setCategories(extract(c)); setSuppliers(extract(s))
        setWarehouses(extract(w)); setSales(extract(sa)); setPurchases(extract(pu)); setStockRows(sr)
      } catch (e) {
        console.error('Dashboard fetch error', e)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  // Stats
  const totalSales = sales.reduce((sum, s) => sum + parseFloat(s.total || 0), 0)
  const totalPurchases = purchases.reduce((sum, p) => sum + parseFloat(p.total || 0), 0)
  const lowStockCount = stockRows.filter(r => r.totalQty > 0 && r.totalQty <= (r.minStock || 0)).length
  const outOfStockCount = stockRows.filter(r => r.totalQty === 0).length

  const stats = [
    { label: 'Total Products', value: products.length, icon: Package, color: 'bg-indigo-500' },
    { label: 'Categories', value: categories.length, icon: Tag, color: 'bg-emerald-500' },
    { label: 'Suppliers', value: suppliers.length, icon: Truck, color: 'bg-amber-500' },
    { label: 'Warehouses', value: warehouses.length, icon: Warehouse, color: 'bg-violet-500' },
    { label: 'Total Sales', value: `$${totalSales.toLocaleString('en', { maximumFractionDigits: 0 })}`, icon: TrendingUp, color: 'bg-sky-500' },
    { label: 'Total Purchases', value: `$${totalPurchases.toLocaleString('en', { maximumFractionDigits: 0 })}`, icon: ShoppingCart, color: 'bg-rose-500' },
  ]

  // Chart data
  const purchaseChartData = buildProductPurchases(purchases)
  const salesChartData = buildProductSales(sales)

  // Table: use stock report rows, show totalQty (units across all warehouses)
  // and compute stock value = totalQty * salePrice from purchases
  const salePriceMap = {}
  purchases.forEach(p => {
    if (p.product?.id && p.salePrice) {
      salePriceMap[p.product.id] = parseFloat(p.salePrice)
    }
  })

  const tableRows = stockRows.slice(0, 10).map(row => {
    const salePrice = salePriceMap[row.productId] || 0
    const stockValue = row.totalQty * salePrice
    return {
      id: row.productId,
      name: row.productName,
      category: row.categoryName || '—',
      totalQty: row.totalQty,
      stockValue,
      status: getStockStatus(row.totalQty, row.minStock || 0),
    }
  })

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-gray-400 text-sm">Loading dashboard...</div>
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
            <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <Icon size={22} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-500 truncate">{label}</p>
              <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Alert */}
      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-3.5 flex items-center gap-3">
          <AlertCircle size={18} className="text-amber-500 flex-shrink-0" />
          <p className="text-sm text-amber-700">
            {lowStockCount > 0 && <><span className="font-semibold">{lowStockCount} product{lowStockCount > 1 ? 's' : ''}</span> running low on stock. </>}
            {outOfStockCount > 0 && <><span className="font-semibold">{outOfStockCount} product{outOfStockCount > 1 ? 's' : ''}</span> out of stock.</>}
          </p>
        </div>
      )}

      {/* Charts side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Chart 1: Product Purchases */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-base font-semibold text-gray-800 mb-0.5">Product Purchases</h2>
          <p className="text-xs text-gray-400 mb-4">Units purchased per product</p>
          <BarChart data={purchaseChartData} valueKey="qty" color="#f43f5e" />
        </div>

        {/* Chart 2: Product Sales */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-base font-semibold text-gray-800 mb-0.5">Product Sales</h2>
          <p className="text-xs text-gray-400 mb-4">Units sold per product</p>
          <BarChart data={salesChartData} valueKey="qty" color="#6366f1" />
        </div>
      </div>

      {/* Recent Products Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">Stock Overview</h2>
          <p className="text-sm text-gray-400 mt-0.5">Current stock value across all warehouses</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">#</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Total Units</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Stock Value</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {tableRows.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400 text-sm">No stock data found</td></tr>
              ) : tableRows.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-gray-400">{p.id}</td>
                  <td className="px-6 py-4 font-medium text-gray-800">{p.name}</td>
                  <td className="px-6 py-4 text-gray-500">{p.category}</td>
                  <td className="px-6 py-4 text-gray-700 text-right">{p.totalQty.toLocaleString()}</td>
                  <td className="px-6 py-4 text-gray-800 font-medium text-right">
                    {p.stockValue > 0
                      ? `$${p.stockValue.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                      : <span className="text-gray-300">—</span>
                    }
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusStyle[p.status]}`}>{p.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
