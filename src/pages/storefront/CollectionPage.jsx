import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import {
  activeProductRows,
  productCardFromRow,
} from '../../services/productService.js'

const paginationPages = ['١', '٢', '٣']

const ALL_CATEGORIES = [
  'العناية بالبشرة',
  'العناية بالشعر',
  'مستلزمات الأطفال',
  'مكياج',
  'عطور',
  'إكسسوارات',
]

const CATEGORY_LABELS = {
  'العناية بالبشرة': 'العناية بالبشرة',
  'العناية بالشعر': 'العناية بالشعر',
  'مستلزمات الأطفال': 'مستلزمات الأطفال',
  'مكياج': 'المكياج',
  'عطور': 'العطور',
  'إكسسوارات': 'الإكسسوارات',
}



function CollectionBreadcrumbs() {
  return (
    <nav className="collection-breadcrumbs" aria-label="مسار الصفحة">
      <a href="/">الرئيسية</a>
      <span aria-hidden="true">‹</span>
      <span>المنتجات</span>
    </nav>
  )
}

function CollectionToolbar({ visibleProductCount }) {
  return (
    <div className="collection-toolbar">
      <CollectionBreadcrumbs />
      <div className="collection-toolbar__controls">
        <span>عرض {visibleProductCount} من {visibleProductCount} منتجاً</span>
        <select aria-label="ترتيب المنتجات" defaultValue="popular">
          <option value="popular">الأكثر شعبية</option>
          <option value="price-asc">السعر: من الأقل إلى الأعلى</option>
          <option value="price-desc">السعر: من الأعلى إلى الأقل</option>
          <option value="newest">أحدث المنتجات</option>
        </select>
      </div>
    </div>
  )
}

function CollectionFilters({
  selectedCategories,
  onCategoryToggle,
  onClearFilters,
}) {
  return (
    <aside className="collection-sidebar" aria-label="فلاتر المنتجات">
      <section className="collection-filter-group">
        <h2>الفئة</h2>
        <ul className="collection-filter-list">
          {ALL_CATEGORIES.map((catName) => (
            <li key={catName}>
              <label className="collection-filter-option">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(catName)}
                  onChange={() => onCategoryToggle(catName)}
                />
                <span>{CATEGORY_LABELS[catName] || catName}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>
      <section className="collection-filter-group">
        <h2>نطاق السعر</h2>
        <input className="collection-price-range" type="range" min="0" max="1000" step="10" aria-label="نطاق السعر" />
        <div className="collection-price-labels">
          <span>٠ ج.م</span>
          <span>١٠٠٠+ ج.م</span>
        </div>
      </section>
      <button className="collection-clear-filters" type="button" onClick={onClearFilters}>
        مسح جميع الفلاتر
      </button>
    </aside>
  )
}


function CollectionPagination() {
  const activePage = '١'

  return (
    <nav className="collection-pagination" aria-label="صفحات المنتجات">
      <button type="button" aria-label="الصفحة السابقة">
        ‹
      </button>
      <div className="collection-pagination__pages">
        {paginationPages.map((pageNumber) => (
          <button className={pageNumber === activePage ? 'collection-pagination__active' : undefined} key={pageNumber} type="button">
            {pageNumber}
          </button>
        ))}
        <span>...</span>
        <button type="button">٨</button>
      </div>
      <button type="button" aria-label="الصفحة التالية">
        ›
      </button>
    </nav>
  )
}

export default function CollectionPage() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()

  const [selectedCategories, setSelectedCategories] = useState([])

  // Parse categories from URL search parameters on load/change
  useEffect(() => {
    const categoryParam = searchParams.get('category')
    if (categoryParam) {
      setSelectedCategories(categoryParam.split(',').map((c) => decodeURIComponent(c)))
    } else {
      setSelectedCategories([])
    }
  }, [searchParams])

  useEffect(() => {
    let isMounted = true

    async function loadActiveProducts() {
      try {
        const activeProducts = await activeProductRows()

        if (isMounted) {
          setProducts(activeProducts)
        }
      } catch (productsLoadError) {
        if (isMounted) {
          setErrorMessage(productsLoadError.message || 'تعذر تحميل المنتجات.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadActiveProducts()

    return () => {
      isMounted = false
    }
  }, [])



  // Toggle category and update URL search params
  const handleCategoryToggle = (categoryName) => {
    const nextCategories = selectedCategories.includes(categoryName)
      ? selectedCategories.filter((c) => c !== categoryName)
      : [...selectedCategories, categoryName]

    setSelectedCategories(nextCategories)

    if (nextCategories.length > 0) {
      setSearchParams({ category: nextCategories.join(',') })
    } else {
      setSearchParams({})
    }
  }

  // Clear all filters
  const handleClearFilters = () => {
    setSelectedCategories([])
    setSearchParams({})
  }

  // Filter products by selected categories
  const filteredProducts = selectedCategories.length > 0
    ? products.filter((p) => selectedCategories.includes(p.category))
    : products

  // Map to the card format required by ProductCard
  const formattedProducts = filteredProducts.map(productCardFromRow)

  return (
    <StorefrontLayout>
      <section className="collection-page app-container">
        <CollectionToolbar visibleProductCount={formattedProducts.length} />
        <div className="collection-layout">
          <CollectionFilters
            selectedCategories={selectedCategories}
            onCategoryToggle={handleCategoryToggle}
            onClearFilters={handleClearFilters}
          />
          <div className="collection-products">
            {isLoading ? (
              <p className="text-on-surface-variant font-body-md">جاري تحميل المنتجات...</p>
            ) : null}
            {errorMessage ? (
              <p className="text-on-surface-variant font-body-md">{errorMessage}</p>
            ) : null}
            {!isLoading && !errorMessage && formattedProducts.length === 0 ? (
              <div style={{
                display: 'grid',
                placeItems: 'center',
                textAlign: 'center',
                padding: 'var(--space-8) var(--space-4)',
                border: '1px dashed rgba(208, 197, 175, 0.4)',
                background: 'var(--color-surface-container-low)',
                color: 'var(--color-on-surface-variant)',
                borderRadius: 'var(--radius-md)',
                gap: 'var(--space-2)',
                marginBlock: 'var(--space-4)',
                width: '100%'
              }}>
                <span style={{ fontSize: '3rem', color: 'var(--color-primary)' }}>✧</span>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--font-size-headline-sm)', color: 'var(--color-primary)' }}>قريباً في ميلانو</h3>
                <p style={{ maxWidth: '24rem', fontSize: 'var(--font-size-body-md)', lineHeight: 1.6 }}>لا توجد منتجات متوفرة حالياً في هذه المجموعة. نحن نعمل على توفير تشكيلة حصرية من أفضل المستحضرات قريباً.</p>
              </div>
            ) : null}
            {!isLoading && !errorMessage && formattedProducts.length > 0 ? (
              <div className="collection-grid">
                {formattedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : null}
            <CollectionPagination />
          </div>
        </div>
      </section>
    </StorefrontLayout>
  )
}
