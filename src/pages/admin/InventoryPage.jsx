import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import {
  deleteProduct,
  inventoryProductFromRow,
  productRows,
} from '../../services/productService.js'

export default function InventoryPage() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [deletingProductId, setDeletingProductId] = useState(null)

  const totalProductsCount = products.length
  const activeBrandsCount = new Set(products.map(p => p.brand)).size
  const lowStockCount = products.filter(p => p.status === 'مخزون منخفض').length
  const newThisMonthCount = products.filter(p => p.isNew).length

  const filteredProducts = products.filter((prod) => {
    const term = searchTerm.toLowerCase()
    return (
      prod.title.toLowerCase().includes(term) ||
      prod.sku.toLowerCase().includes(term) ||
      prod.brand.toLowerCase().includes(term) ||
      prod.category.toLowerCase().includes(term)
    )
  })

  useEffect(() => {
    let isMounted = true

    async function loadProducts() {
      try {
        const inventoryRows = await productRows()

        if (isMounted) {
          setProducts(inventoryRows.map(inventoryProductFromRow))
        }
      } catch (productsLoadError) {
        if (isMounted) {
          setErrorMessage(productsLoadError.message || 'تعذر تحميل المنتجات من Supabase.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadProducts()

    return () => {
      isMounted = false
    }
  }, [])

  const searchChanged = (e) => {
    setSearchTerm(e.target.value)
  }

  const productDeleted = async (id, name) => {
    if (confirm(`هل أنت متأكد من حذف المنتج "${name}"؟`)) {
      setDeletingProductId(id)
      setErrorMessage('')

      try {
        await deleteProduct(id)
        setProducts(products.filter((p) => p.id !== id))
      } catch (productDeleteError) {
        setErrorMessage(productDeleteError.message || 'تعذر حذف المنتج من Supabase.')
      } finally {
        setDeletingProductId(null)
      }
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

      {errorMessage ? (
        <div className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
          {errorMessage}
        </div>
      ) : null}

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
              onChange={searchChanged}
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
              {isLoading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '32px', color: 'rgba(77, 70, 53, 0.5)' }}>
                    جاري تحميل المنتجات من Supabase...
                  </td>
                </tr>
              ) : filteredProducts.length > 0 ? (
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
                      <span className={`status-badge-pill ${prod.status === 'متوفر'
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
                          onClick={() => navigate(`/admin/inventory/${prod.id}/edit`)}
                        >
                          <span className="material-symbols-outlined">edit</span>
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => productDeleted(prod.id, prod.title)}
                          disabled={deletingProductId === prod.id}
                        >
                          <span className="material-symbols-outlined">{deletingProductId === prod.id ? 'hourglass_empty' : 'delete'}</span>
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
