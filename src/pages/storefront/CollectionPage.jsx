import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import {
  activeProductRows,
  productCardFromRow,
} from '../../services/productService.js'

const paginationPages = ['١', '٢', '٣']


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
  availableCategories,
  selectedCategories,
  onCategoryToggle,
  onClearFilters,
}) {
  return (
    <aside className="collection-sidebar" aria-label="فلاتر المنتجات">
      <section className="collection-filter-group">
        <h2>الفئة</h2>
        <ul className="collection-filter-list">
          {availableCategories.map((catName) => (
            <li key={catName}>
              <label className="collection-filter-option">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(catName)}
                  onChange={() => onCategoryToggle(catName)}
                />
                <span>{catName}</span>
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

  // Extract all unique categories present in the products
  const availableCategories = [...new Set(products.map((p) => p.category))].filter(Boolean)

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
            availableCategories={availableCategories}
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
              <p className="text-on-surface-variant font-body-md">لا توجد منتجات متاحة حالياً في هذه المجموعة.</p>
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
