import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import {
  activeProductRows,
  productCardFromRow,
} from '../../services/productService.js'
import { addWishlistItem, wishlistProductIds } from '../../services/wishlistService.js'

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
  maxPrice,
  maxLimit,
  onPriceChange,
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
        <input
          className="collection-price-range"
          type="range"
          min="0"
          max={maxLimit}
          step="10"
          value={maxPrice}
          onChange={(e) => onPriceChange(Number(e.target.value))}
          aria-label="نطاق السعر"
        />
        <div className="collection-price-labels">
          <span>٠ ج.م</span>
          <span>{maxPrice} ج.م</span>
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

function LoginRequiredWindow({ onClose, onLoginClick }) {
  return (
    <div className="login-required-window" role="presentation">
      <div className="login-required-window__backdrop" onClick={onClose} />
      <section className="login-required-window__panel" role="dialog" aria-modal="true" aria-labelledby="login-required-title">
        <button className="login-required-window__close" type="button" aria-label="إغلاق" onClick={onClose}>
          ×
        </button>
        <span className="login-required-window__icon" aria-hidden="true">♡</span>
        <h2 id="login-required-title">تسجيل الدخول مطلوب</h2>
        <p>لازم تسجل دخول الأول عشان تضيف المنتج لقائمة المفضلة الخاصة بك.</p>
        <button className="button button--primary" type="button" onClick={onLoginClick}>
          تسجيل الدخول
        </button>
      </section>
    </div>
  )
}

export default function CollectionPage() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [wishlistMessage, setWishlistMessage] = useState('')
  const [wishlistProductIdSet, setWishlistProductIdSet] = useState(() => new Set())
  const [showLoginWindow, setShowLoginWindow] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { isLoadingSession, user } = useAuthSession()

  // Calculate dynamic maxLimit from actual products in database
  const maxLimit = products.length > 0
    ? Math.ceil(Math.max(...products.map((p) => Number(p.price))) / 100) * 100
    : 1000

  const selectedCategories = useMemo(() => {
    const categoryParam = searchParams.get('category')

    return categoryParam
      ? categoryParam.split(',').map((categoryName) => decodeURIComponent(categoryName))
      : []
  }, [searchParams])

  const priceParam = searchParams.get('maxPrice')
  const maxPrice = priceParam ? Number(priceParam) : maxLimit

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

  useEffect(() => {
    let isMounted = true

    async function loadWishlistItems() {
      if (!user) {
        setWishlistProductIdSet(new Set())
        return
      }

      try {
        const productIds = await wishlistProductIds(user.id)

        if (isMounted) {
          setWishlistProductIdSet(new Set(productIds))
        }
      } catch (wishlistLoadError) {
        if (isMounted) {
          setWishlistMessage(wishlistLoadError.message || 'تعذر تحميل قائمة المفضلة.')
        }
      }
    }

    loadWishlistItems()

    return () => {
      isMounted = false
    }
  }, [user])

  // Toggle category and update URL search params preserving others
  const handleCategoryToggle = (categoryName) => {
    const nextCategories = selectedCategories.includes(categoryName)
      ? selectedCategories.filter((c) => c !== categoryName)
      : [...selectedCategories, categoryName]

    const currentParams = Object.fromEntries(searchParams.entries())
    if (nextCategories.length > 0) {
      setSearchParams({ ...currentParams, category: nextCategories.join(',') })
    } else {
      const rest = { ...currentParams }
      delete rest.category
      setSearchParams(rest)
    }
  }

  // Handle price change slider and update URL search params preserving others
  const handlePriceChange = (val) => {
    const currentParams = Object.fromEntries(searchParams.entries())
    if (val < maxLimit) {
      setSearchParams({ ...currentParams, maxPrice: val })
    } else {
      const rest = { ...currentParams }
      delete rest.maxPrice
      setSearchParams(rest)
    }
  }

  // Clear all filters
  const handleClearFilters = () => {
    setSearchParams({})
  }

  const handleWishlistClick = async (product) => {
    setWishlistMessage('')

    if (isLoadingSession) {
      setWishlistMessage('جاري التحقق من تسجيل الدخول...')
      return
    }

    if (!user) {
      setShowLoginWindow(true)
      return
    }

    if (wishlistProductIdSet.has(product.id)) {
      setWishlistMessage('المنتج موجود بالفعل في المفضلة.')
      return
    }

    try {
      await addWishlistItem({ productId: product.id, userId: user.id })
      setWishlistProductIdSet((currentIds) => new Set(currentIds).add(product.id))
      setWishlistMessage('تمت إضافة المنتج إلى المفضلة.')
    } catch (wishlistError) {
      setWishlistMessage(wishlistError.message || 'تعذر إضافة المنتج إلى المفضلة.')
    }
  }

  const handleQuickBuyClick = (product) => {
    navigate(`/checkout/payment?quick_buy=${product.id}`)
  }

  const handleLoginClick = () => {
    navigate('/login')
  }

  // Filter products by selected categories and price range
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(p.category)
    const matchesPrice = Number(p.price) <= maxPrice
    return matchesCategory && matchesPrice
  })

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
            maxPrice={maxPrice}
            maxLimit={maxLimit}
            onPriceChange={handlePriceChange}
          />
          <div className="collection-products">
            {wishlistMessage ? (
              <p className="collection-status-message text-on-surface-variant font-body-md">{wishlistMessage}</p>
            ) : null}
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
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistProductIdSet.has(product.id)}
                    isWishlistDisabled={isLoadingSession}
                    onQuickBuyClick={handleQuickBuyClick}
                    onWishlistClick={handleWishlistClick}
                  />
                ))}
              </div>
            ) : null}
            <CollectionPagination />
          </div>
        </div>
      </section>
      {showLoginWindow ? (
        <LoginRequiredWindow onClose={() => setShowLoginWindow(false)} onLoginClick={handleLoginClick} />
      ) : null}
    </StorefrontLayout>
  )
}
