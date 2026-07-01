import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import {
  deleteProduct,
  inventoryProductFromRow,
  productRows,
  formatCurrency,
} from '../../services/productService.js'
import * as XLSX from 'xlsx'

export default function InventoryPage() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [deletingProductId, setDeletingProductId] = useState(null)

  // Filter & Sort States
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedBrand, setSelectedBrand] = useState('all')
  const [sortBy, setSortBy] = useState('none')
  const [isExporting, setIsExporting] = useState(false)

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const totalProductsCount = products.length
  const activeBrandsCount = new Set(products.map(p => p.brand).filter(Boolean)).size
  const lowStockCount = products.filter(p => p.status === 'مخزون منخفض').length
  const totalInventoryValue = products.reduce((sum, p) => sum + (p.priceRaw * p.quantity), 0)

  // Dynamically extract unique categories and brands from loaded products
  const categoriesList = ['all', ...new Set(products.map(p => p.category).filter(Boolean))].sort()
  const brandsList = ['all', ...new Set(products.map(p => p.brand).filter(Boolean))].sort()

  const filteredProducts = products.filter((prod) => {
    const term = searchTerm.toLowerCase()
    
    // Search Term Filter
    const matchesSearch = (
      prod.title.toLowerCase().includes(term) ||
      prod.sku.toLowerCase().includes(term) ||
      (prod.brand && prod.brand.toLowerCase().includes(term)) ||
      (prod.category && prod.category.toLowerCase().includes(term))
    )

    // Category Filter
    const matchesCategory = selectedCategory === 'all' || prod.category === selectedCategory

    // Status Filter
    const matchesStatus = selectedStatus === 'all' || prod.status === selectedStatus

    // Brand Filter
    const matchesBrand = selectedBrand === 'all' || prod.brand === selectedBrand

    return matchesSearch && matchesCategory && matchesStatus && matchesBrand
  })

  // Apply Sorting
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') {
      return a.priceRaw - b.priceRaw
    }
    if (sortBy === 'price-desc') {
      return b.priceRaw - a.priceRaw
    }
    if (sortBy === 'name-asc') {
      return a.title.localeCompare(b.title, 'ar')
    }
    return 0
  })

  // Pagination Math
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedProducts = sortedProducts.slice(startIndex, endIndex)

  // Auto-reset page when filtering
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentPage(1)
  }, [searchTerm, selectedCategory, selectedStatus, selectedBrand, sortBy])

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

  const handleExport = () => {
    setIsExporting(true)
    try {
      const formattedDate = new Intl.DateTimeFormat('ar-EG', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date())

      const aoa = [
        ['ميلانو لمستحضرات التجميل الفاخرة - تقرير جرد المخزون التفصيلي'],
        [`تاريخ التصدير: ${formattedDate}`],
        [] // empty spacer row
      ]

      // Columns Headers
      const headers = [
        'اسم المنتج',
        'الرمز (SKU)',
        'العلامة التجارية',
        'الفئة',
        'السعر الفردي',
        'الخصم',
        'الكمية المتوفرة',
        'قيمة المخزون الكلية للمنتج',
        'الحالة'
      ]
      aoa.push(headers)

      // Calculate totals
      let totalQty = 0
      let totalVal = 0

      sortedProducts.forEach((prod) => {
        const qty = prod.quantity ?? 0
        const price = prod.priceRaw ?? 0
        const itemTotalValue = qty * price
        totalQty += qty
        totalVal += itemTotalValue

        aoa.push([
          prod.title,
          prod.sku || '-',
          prod.brand || '-',
          prod.category || '-',
          formatCurrency(price),
          prod.discount || '-',
          `${qty} قطعة`,
          formatCurrency(itemTotalValue),
          prod.status
        ])
      })

      // Add empty spacer row before summary
      aoa.push([])

      // Add Summary Rows
      aoa.push([
        'إجمالي قطع المخزون',
        '',
        '',
        '',
        '',
        '',
        `${totalQty} قطعة`,
        '',
        ''
      ])
      aoa.push([
        'إجمالي قيمة المخزون الكلية',
        '',
        '',
        '',
        '',
        '',
        formatCurrency(totalVal),
        '',
        ''
      ])

      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.aoa_to_sheet(aoa)

      ws['!dir'] = 'rtl'

      // Auto-fit column widths
      const colWidths = []
      aoa.forEach((row, rIdx) => {
        row.forEach((val, cIdx) => {
          const valStr = String(val || '')
          let len = valStr.length
          // Ignore title/metadata row lengths for column sizing
          if (rIdx < 3) {
            len = 10
          }
          const wch = Math.max(len + 4, 12)
          if (!colWidths[cIdx] || colWidths[cIdx] < wch) {
            colWidths[cIdx] = wch
          }
        })
      })
      ws['!cols'] = colWidths.map(w => ({ wch: w }))

      XLSX.utils.book_append_sheet(wb, ws, 'تقرير المخزون')

      if (!wb.Workbook) wb.Workbook = {}
      if (!wb.Workbook.Views) wb.Workbook.Views = [{}]
      wb.Workbook.Views[0].RTL = true

      XLSX.writeFile(wb, 'تقرير_المخزون_ميلانو.xlsx')
    } catch (err) {
      console.error('Error exporting inventory:', err)
      alert('حدث خطأ أثناء تصدير المخزون.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleResetFilters = () => {
    setSelectedCategory('all')
    setSelectedBrand('all')
    setSelectedStatus('all')
    setSortBy('none')
    setSearchTerm('')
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
          <p className="card-title" style={{ fontSize: '12px', marginBottom: '8px' }}>قيمة المخزون الكلية</p>
          <p className="card-value" style={{ fontSize: '22px', color: 'var(--admin-color-tertiary)', fontWeight: 'bold' }}>{formatCurrency(totalInventoryValue)}</p>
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
            <button 
              className={`action-btn ${isFilterOpen ? 'active' : ''}`}
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              style={{
                backgroundColor: isFilterOpen ? 'var(--color-primary-container)' : 'var(--color-surface-container-high)',
                color: isFilterOpen ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                borderRadius: 'var(--radius-lg)',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '14px'
              }}
            >
              <span className="material-symbols-outlined">filter_list</span>
              تصفية
            </button>
            <button 
              className="action-btn" 
              onClick={handleExport}
              disabled={isExporting}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                borderRadius: 'var(--radius-lg)',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '14px',
                backgroundColor: 'var(--color-surface-container-high)',
                color: 'var(--color-on-surface-variant)'
              }}
            >
              <span className="material-symbols-outlined">download</span>
              {isExporting ? 'جاري التصدير...' : 'تصدير'}
            </button>
          </div>
        </div>

        {/* Dropdown filter options */}
        {isFilterOpen && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            padding: '20px 24px',
            backgroundColor: 'var(--color-surface-container-low)',
            borderBottom: '1px solid rgba(208, 197, 175, 0.15)',
            alignItems: 'flex-end'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>الفئة</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-outline-variant)',
                  background: 'var(--color-surface-container-lowest)',
                  color: 'var(--color-on-surface)',
                  fontSize: '13px',
                  direction: 'rtl'
                }}
              >
                <option value="all">كل الفئات</option>
                {categoriesList.filter(c => c !== 'all').map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>العلامة التجارية</label>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-outline-variant)',
                  background: 'var(--color-surface-container-lowest)',
                  color: 'var(--color-on-surface)',
                  fontSize: '13px',
                  direction: 'rtl'
                }}
              >
                <option value="all">كل العلامات</option>
                {brandsList.filter(b => b !== 'all').map(brd => (
                  <option key={brd} value={brd}>{brd}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>حالة التوفر</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-outline-variant)',
                  background: 'var(--color-surface-container-lowest)',
                  color: 'var(--color-on-surface)',
                  fontSize: '13px',
                  direction: 'rtl'
                }}
              >
                <option value="all">كل الحالات</option>
                <option value="متوفر">متوفر</option>
                <option value="مخزون منخفض">مخزون منخفض</option>
                <option value="نفد من المخزون">نفد من المخزون</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>الترتيب حسب</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-outline-variant)',
                  background: 'var(--color-surface-container-lowest)',
                  color: 'var(--color-on-surface)',
                  fontSize: '13px',
                  direction: 'rtl'
                }}
              >
                <option value="none">الترتيب الافتراضي</option>
                <option value="price-asc">السعر: من الأقل للأعلى</option>
                <option value="price-desc">السعر: من الأعلى للأقل</option>
                <option value="name-asc">الاسم: أ - ي</option>
              </select>
            </div>

            <div>
              <button
                onClick={handleResetFilters}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-outline-variant)',
                  backgroundColor: 'transparent',
                  color: 'var(--color-on-surface-variant)',
                  cursor: 'pointer',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  width: '100%',
                  height: '38px',
                  fontWeight: '600'
                }}
              >
                <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                إعادة ضبط
              </button>
            </div>
          </div>
        )}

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
                <th>المخزون الحالي</th>
                <th>الحالة</th>
                <th style={{ textAlign: 'left' }}>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '32px', color: 'rgba(77, 70, 53, 0.5)' }}>
                    جاري تحميل المنتجات من Supabase...
                  </td>
                </tr>
              ) : paginatedProducts.length > 0 ? (
                paginatedProducts.map((prod) => (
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
                    <td style={{ fontWeight: '600', color: 'var(--color-on-surface)' }}>{prod.quantity} قطعة</td>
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
                  <td colSpan="8" style={{ textAlign: 'center', padding: '32px', color: 'rgba(77, 70, 53, 0.5)' }}>
                    لم يتم العثور على أي منتجات مطابقة لعملية البحث.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {sortedProducts.length > 0 && (
          <div className="pagination-bar">
            <p className="pagination-info">
              عرض {startIndex + 1} إلى {Math.min(endIndex, sortedProducts.length)} من إجمالي {sortedProducts.length} منتج
            </p>
            <div className="pagination-controls">
              <button 
                className="page-btn" 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => prev - 1)}
              >
                السابق
              </button>
              
              {Array.from({ length: totalPages }, (_, index) => {
                const pageNum = index + 1
                return (
                  <button 
                    key={pageNum}
                    className={`page-btn ${currentPage === pageNum ? 'active-page' : ''}`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                )
              })}

              <button 
                className="page-btn" 
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage(prev => prev + 1)}
              >
                التالي
              </button>
            </div>
          </div>
        )}
      </section>
    </AdminLayout>
  )
}
