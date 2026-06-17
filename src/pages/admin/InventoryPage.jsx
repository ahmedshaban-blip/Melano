import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'

export default function InventoryPage() {
  const navigate = useNavigate()

  // Mock data of products
  const [products, setProducts] = useState([
    {
      id: 1,
      sku: 'MIL-VS-001',
      title: 'سيروم فيلفيت سكين',
      price: '$125.00',
      discount: '15%',
      brand: 'MILANO',
      category: 'العناية بالبشرة',
      status: 'متوفر',
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCnKoxFrT0Ny3uXHf-5fWrZ0oQEZxfFvRDJq_TeddFM0elWcYg7Qr6QfBRhgy_SLHC89QGr6JDFPFqKVXuQecuxeZMas2SoYAxsZBg5B3sF52Se_woAZe89ua28bsyCtRGVfLxO4gOzv9ScRQBSBAbinicBNnZxiygbtVMVaK_PpPD4kYbfnxqB_b8Wx3_o1oBqm80X80VIZIMjE6tYc0JAFLbAQ_U_vqeyuLzv_HODyulDP-121X0hMUmy8ZdYTIeMpL_h0ZlnXsY',
      isNew: false
    },
    {
      id: 2,
      sku: 'MIL-RP-042',
      title: 'روج باشونيت 04',
      price: '$45.00',
      discount: '-',
      brand: 'MILANO',
      category: 'مكياج',
      status: 'مخزون منخفض',
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBrAvnOVbZhEOTS1Nk2WzE2_no9R7MvS_8D81_lsRIHjb-Qx3VUjhLgvrA2UJZxLX6Yx-Rfg05xOn2_iSmwMFFyLqeOUAITeVe9SkGHVxgV-DgW590YIpWOGNK1So6ldWtKCsRJD4F7qSKtKLHyb6P5SWsDoBzMeOBcqmPhWLoB_n3ND4IeUKnOXSqXjGXKEMZnjQXnfXs2Rsaunzu3OE5woxECyWa8X-KVbRUlbqVAR-ewm1u_aTaN_A_hyAOOPyqmfV7E4CUtZ8',
      isNew: false
    },
    {
      id: 3,
      sku: 'MIL-AF-105',
      title: 'عطر أورا 50 مل',
      price: '$180.00',
      discount: '20%',
      brand: 'MILANO Elite',
      category: 'عطور',
      status: 'نفد من المخزون',
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBqMMKYrq5ejCLS8mla6bSI6ci6luP1CPZfdW0DQHlb-F1ZN4QRCTw6gsoKSOC0bzPCRqqCkHkgFYVJFIWMyz9pwAkouTiJbfe0PeIqldd81iF7bmvXB4zisrUASRSba_0-2p2x3OnV-yZwhpMUP_GPGYHSiGy6tMt5Opj4UvyjIrcSIiGJFnvrJX7rNxvDNtb5cNACa81tGnhHzEnIwvoPvbF1SLHP0YB1u7cjs3WLJtyrSWB-JIOmzfH_GGCvNhC1MmvgmcuHMVE',
      isNew: false
    }
  ])

  // UI state
  const [searchTerm, setSearchTerm] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)

  // Calculate stats dynamically with offsets to keep realistic big numbers
  const totalProductsCount = 1281 + products.length
  const activeBrandsCount = 22 + new Set(products.map(p => p.brand)).size
  const lowStockCount = 11 + products.filter(p => p.status === 'مخزون منخفض').length
  const newThisMonthCount = 47 + products.filter(p => p.isNew).length

  // Filter products based on search term
  const filteredProducts = products.filter((prod) => {
    const term = searchTerm.toLowerCase()
    return (
      prod.title.toLowerCase().includes(term) ||
      prod.sku.toLowerCase().includes(term) ||
      prod.brand.toLowerCase().includes(term) ||
      prod.category.toLowerCase().includes(term)
    )
  })

  // Handlers
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value)
  }

  const handleDeleteProduct = (id, name) => {
    if (confirm(`هل أنت متأكد من حذف المنتج "${name}"؟`)) {
      setProducts(products.filter((p) => p.id !== id))
    }
  }

  return (
    <AdminLayout>
      {/* Header Section */}
      <header className="dashboard-header">
        <div>
          <h2>مخزون المنتجات</h2>
          <p className="text-on-surface-variant font-body-md">إدارة كتالوج المنتجات الفاخرة ومستويات المخزون.</p>
        </div>
        <div className="header-actions">
          <button className="add-product-btn" onClick={() => navigate('/admin/inventory/add')}>
            <span className="material-symbols-outlined">add</span>
            إضافة منتج
          </button>
        </div>
      </header>

      {/* Stats Overview */}
      <section className="metrics-grid-container">
        <div className="luxury-dashboard-card" style={{ padding: '20px' }}>
          <p className="card-title" style={{ fontSize: '12px', marginBottom: '8px' }}>إجمالي المنتجات</p>
          <p className="card-value" style={{ fontSize: '30px', color: 'var(--color-primary)' }}>{totalProductsCount.toLocaleString()}</p>
        </div>
        <div className="luxury-dashboard-card" style={{ padding: '20px' }}>
          <p className="card-title" style={{ fontSize: '12px', marginBottom: '8px' }}>العلامات التجارية النشطة</p>
          <p className="card-value" style={{ fontSize: '30px', color: 'var(--color-primary)' }}>{activeBrandsCount}</p>
        </div>
        <div className="luxury-dashboard-card" style={{ padding: '20px' }}>
          <p className="card-title" style={{ fontSize: '12px', marginBottom: '8px' }}>مخزون منخفض</p>
          <p className="card-value" style={{ fontSize: '30px', color: 'var(--color-error)' }}>{lowStockCount}</p>
        </div>
        <div className="luxury-dashboard-card" style={{ padding: '20px' }}>
          <p className="card-title" style={{ fontSize: '12px', marginBottom: '8px' }}>جديد هذا الشهر</p>
          <p className="card-value" style={{ fontSize: '30px', color: 'var(--admin-color-tertiary)' }}>{newThisMonthCount}</p>
        </div>
      </section>

      {/* Table Controls and Data Table */}
      <section className="table-controls-wrapper">
        {/* Controls Bar */}
        <div className="controls-bar">
          <div className={`search-input-wrapper ${searchFocused ? 'focused' : ''}`}>
            <span className="material-symbols-outlined search-icon">search</span>
            <input 
              className="search-input" 
              placeholder="ابحث بالاسم، العلامة التجارية أو SKU..." 
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
          </div>
          <div className="action-buttons">
            <button className="action-btn" onClick={() => alert('تم تفعيل واجهة التصفية.')}>
              <span className="material-symbols-outlined">filter_list</span>
              تصفية
            </button>
            <button className="action-btn" onClick={() => alert('تم تصدير المخزون كملف Excel.')}>
              <span className="material-symbols-outlined">download</span>
              تصدير
            </button>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="table-responsive">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>المنتج</th>
                <th>السعر</th>
                <th>الخصم</th>
                <th>العلامة التجارية</th>
                <th>الفئة</th>
                <th>الحالة</th>
                <th style={{ textAlign: 'left' }}>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((prod) => (
                  <tr key={prod.id}>
                    <td>
                      <div className="product-info-cell">
                        <img 
                          className="product-table-img" 
                          src={prod.imageUrl} 
                          alt={prod.title} 
                        />
                        <div>
                          <p className="product-name-txt">{prod.title}</p>
                          <p className="product-sku-txt">SKU: {prod.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="cell-price">{prod.price}</td>
                    <td>{prod.discount}</td>
                    <td>{prod.brand}</td>
                    <td>{prod.category}</td>
                    <td>
                      <span className={`status-badge-pill ${
                        prod.status === 'متوفر' 
                          ? 'badge-available' 
                          : prod.status === 'مخزون منخفض'
                          ? 'badge-low-stock'
                          : 'badge-out-of-stock'
                      }`}>
                        {prod.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-icons-wrapper">
                        <button 
                          className="edit-btn" 
                          onClick={() => alert(`تعديل المنتج "${prod.title}"`)}
                        >
                          <span className="material-symbols-outlined">edit</span>
                        </button>
                        <button 
                          className="delete-btn" 
                          onClick={() => handleDeleteProduct(prod.id, prod.title)}
                        >
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '32px', color: 'rgba(77, 70, 53, 0.5)' }}>
                    لم يتم العثور على أي منتجات مطابقة لعملية البحث.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="pagination-bar">
          <p className="pagination-info">
            عرض 1 إلى {filteredProducts.length} من أصل {totalProductsCount} مدخل
          </p>
          <div className="pagination-controls">
            <button className="page-btn" disabled>السابق</button>
            <button className="page-btn active-page">1</button>
            <button className="page-btn" onClick={() => alert('تحميل الصفحة الثانية...')}>2</button>
            <button className="page-btn" onClick={() => alert('تحميل الصفحة التالية...')}>التالي</button>
          </div>
        </div>
      </section>
    </AdminLayout>
  )
}
