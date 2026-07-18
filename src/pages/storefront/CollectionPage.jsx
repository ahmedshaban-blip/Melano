import { useEffect, useMemo, useState, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { useSeo } from '../../hooks/useSeo.js'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { useAuthInterception } from '../../context/AuthBarrierContext.jsx'
import {
  activeProductRows,
  fetchAllBrands,
  productCardFromRow,
} from '../../services/productService.js'
import { addWishlistItem, removeWishlistItem, wishlistProductIds } from '../../services/wishlistService.js'

const PRODUCTS_PER_PAGE = 6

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

function CollectionToolbar({
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  activeFiltersCount,
  onFilterToggle,
}) {
  return (
    <div className="collection-toolbar">
      <CollectionBreadcrumbs />
      <div className="collection-toolbar__controls">
        <button
          type="button"
          className="filter-toggle-btn"
          onClick={onFilterToggle}
          aria-label="تصفية المنتجات"
        >
          <span className="material-symbols-outlined">tune</span>
          <span>تصفية</span>
          {activeFiltersCount > 0 && (
            <span className="filter-toggle-btn__badge">{activeFiltersCount}</span>
          )}
        </button>
        {/* <span>عرض {visibleProductCount} من {visibleProductCount} منتجاً</span> */}
        <select
          aria-label="ترتيب المنتجات"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="popular">الأكثر شعبية</option>
          <option value="price-asc">السعر: من الأقل إلى الأعلى</option>
          <option value="price-desc">السعر: من الأعلى إلى الأقل</option>
          <option value="newest">أحدث المنتجات</option>
        </select>
        <div className="collection-view-toggle collection-view-toggle--desktop" role="group" aria-label="طريقة عرض المنتجات">
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === 'grid' ? 'view-toggle-btn--active' : ''}`}
            onClick={() => onViewModeChange('grid')}
            aria-label="عرض شبكة"
            aria-pressed={viewMode === 'grid'}
          >
            <span className="material-symbols-outlined">grid_view</span>
          </button>
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === 'list' ? 'view-toggle-btn--active' : ''}`}
            onClick={() => onViewModeChange('list')}
            aria-label="عرض قائمة"
            aria-pressed={viewMode === 'list'}
          >
            <span className="material-symbols-outlined">view_list</span>
          </button>
        </div>
      </div>
    </div>
  )
}

const BRANDS_VISIBLE_LIMIT = 7

function CollectionFilters({
  selectedCategories,
  onCategoryToggle,
  allBrands,
  selectedBrands,
  onBrandToggle,
  onClearFilters,
  maxPrice,
  maxLimit,
  onPriceChange,
  isOpen,
  onClose,
}) {
  const [showAllBrands, setShowAllBrands] = useState(false)
  const visibleBrands = showAllBrands ? allBrands : allBrands.slice(0, BRANDS_VISIBLE_LIMIT)
  const hasMore = allBrands.length > BRANDS_VISIBLE_LIMIT

  return (
    <aside className={`collection-sidebar${isOpen ? ' collection-sidebar--open' : ''}`} aria-label="فلاتر المنتجات">
      <div className="filter-drawer-header">
        <h3>تصفية المنتجات</h3>
        <button type="button" className="filter-drawer-close-btn" onClick={onClose} aria-label="إغلاق">
          ✕
        </button>
      </div>
      <div className="filter-drawer-content">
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
        {allBrands.length > 0 ? (
          <section className="collection-filter-group">
            <h2>العلامة التجارية</h2>
            <ul className="collection-filter-list">
              {visibleBrands.map((brand) => (
                <li key={brand}>
                  <label className="collection-filter-option">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => onBrandToggle(brand)}
                    />
                    <span>{brand}</span>
                  </label>
                </li>
              ))}
            </ul>
            {hasMore ? (
              <button
                type="button"
                className="collection-filter-show-more"
                onClick={() => setShowAllBrands((prev) => !prev)}
              >
                {showAllBrands
                  ? `عرض أقل ▴`
                  : `عرض أكثر (${allBrands.length - BRANDS_VISIBLE_LIMIT}) ▾`}
              </button>
            ) : null}
          </section>
        ) : null}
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
      </div>
      <div className="filter-drawer-footer">
        <button className="button button--primary" type="button" onClick={onClose}>
          عرض النتائج
        </button>
      </div>
    </aside>
  )
}


function InfiniteScrollPagination({ visibleCount, totalCount, onLoadMore }) {
  const sentinelRef = useRef(null)

  useEffect(() => {
    if (visibleCount >= totalCount) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onLoadMore()
        }
      },
      { threshold: 0.1 }
    )

    const currentSentinel = sentinelRef.current
    if (currentSentinel) {
      observer.observe(currentSentinel)
    }

    return () => {
      if (currentSentinel) {
        observer.unobserve(currentSentinel)
      }
    }
  }, [visibleCount, totalCount, onLoadMore])

  if (totalCount <= 0) return null

  return (
    <div className="load-more-container">
      {visibleCount < totalCount && (
        <div
          ref={sentinelRef}
          style={{
            padding: 'var(--space-6) 0',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%'
          }}
        >
          <div className="product-card__spinner" style={{ width: '2rem', height: '2rem', borderTopColor: 'var(--color-primary)' }} />
        </div>
      )}
    </div>
  )
}

export function LoginRequiredWindow({ onClose, onLoginClick }) {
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
  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem('melano_view_mode') || 'grid'
    } catch {
      return 'grid'
    }
  })

  const handleViewModeChange = (mode) => {
    setViewMode(mode)
    try {
      localStorage.setItem('melano_view_mode', mode)
    } catch (e) {
      console.error(e)
    }
  }

  const [showMobileFilters, setShowMobileFilters] = useState(false)

  const [allBrands, setAllBrands] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [wishlistMessage, setWishlistMessage] = useState('')
  const [wishlistProductIdSet, setWishlistProductIdSet] = useState(() => new Set())
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { isLoadingSession, user } = useAuthSession()
  const { addItem, removeItem, cartItems, addingProductId } = useCart()
  const { handleAction } = useAuthInterception()
  const cartProductIdSet = useMemo(() => new Set(cartItems.map((item) => item.product.id)), [cartItems])

  // Calculate dynamic maxLimit from actual products in database
  const maxLimit = products.length > 0
    ? Math.ceil(Math.max(...products.map((p) => Number(p.price))) / 100) * 100
    : 1000

  // Derive unique sorted brands from loaded products (removed — now loaded from DB directly)

  const selectedCategories = useMemo(() => {
    const categoryParam = searchParams.get('category')

    return categoryParam
      ? categoryParam.split(',').map((categoryName) => decodeURIComponent(categoryName))
      : []
  }, [searchParams])

  const selectedBrands = useMemo(() => {
    const brandParam = searchParams.get('brand')

    return brandParam
      ? brandParam.split(',').map((b) => decodeURIComponent(b))
      : []
  }, [searchParams])

  const dynamicSeoTitle = useMemo(() => {
    if (selectedCategories.length === 1) {
      return `مستحضرات ${selectedCategories[0]}`
    }
    if (selectedBrands.length === 1) {
      return `ماركة ${selectedBrands[0]}`
    }
    return 'المجموعة الكاملة'
  }, [selectedCategories, selectedBrands])

  const dynamicSeoDescription = useMemo(() => {
    if (selectedCategories.length === 1) {
      return `تصفحي أحدث مستحضرات ${selectedCategories[0]} الفاخرة من متجر ميلانو. منتجات تجميل وعناية أصلية وعالية الجودة.`
    }
    return 'تصفحي مجموعتنا الكاملة من مستحضرات التجميل والعناية بالبشرة والشعر والعطور الفاخرة في متجر ميلانو.'
  }, [selectedCategories])

  useSeo({
    title: dynamicSeoTitle,
    description: dynamicSeoDescription,
    canonicalUrl: 'https://melano.store/collection',
  })

  const priceParam = searchParams.get('maxPrice')
  const maxPrice = priceParam ? Number(priceParam) : maxLimit

  const currentPage = Math.max(1, Number(searchParams.get('page') || 1))
  const sortBy = searchParams.get('sortBy') || 'popular'

  useEffect(() => {
    fetchAllBrands()
      .then(setAllBrands)
      .catch(() => setAllBrands([]))
  }, [])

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

  useEffect(() => {
    if (wishlistMessage) {
      const timer = setTimeout(() => {
        setWishlistMessage('')
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [wishlistMessage])

  // Toggle category and update URL search params preserving others
  const handleCategoryToggle = (categoryName) => {
    const nextCategories = selectedCategories.includes(categoryName)
      ? selectedCategories.filter((c) => c !== categoryName)
      : [...selectedCategories, categoryName]

    const currentParams = Object.fromEntries(searchParams.entries())
    const next = { ...currentParams }
    delete next.page // reset to page 1 when filter changes
    if (nextCategories.length > 0) {
      setSearchParams({ ...next, category: nextCategories.join(',') })
    } else {
      delete next.category
      setSearchParams(next)
    }
  }

  // Toggle brand and update URL search params
  const handleBrandToggle = (brand) => {
    const nextBrands = selectedBrands.includes(brand)
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand]

    const currentParams = Object.fromEntries(searchParams.entries())
    const next = { ...currentParams }
    delete next.page // reset to page 1 when filter changes
    if (nextBrands.length > 0) {
      setSearchParams({ ...next, brand: nextBrands.join(',') })
    } else {
      delete next.brand
      setSearchParams(next)
    }
  }

  // Handle price change slider and update URL search params preserving others
  const handlePriceChange = (val) => {
    const currentParams = Object.fromEntries(searchParams.entries())
    const next = { ...currentParams }
    delete next.page // reset to page 1 when filter changes
    if (val < maxLimit) {
      setSearchParams({ ...next, maxPrice: val })
    } else {
      delete next.maxPrice
      setSearchParams(next)
    }
  }

  // Handle sorting change and update URL search params
  const handleSortChange = (val) => {
    const currentParams = Object.fromEntries(searchParams.entries())
    const next = { ...currentParams }
    delete next.page // reset page to 1 when sort changes
    if (val !== 'popular') {
      setSearchParams({ ...next, sortBy: val })
    } else {
      delete next.sortBy
      setSearchParams(next)
    }
  }

  // Clear all filters
  const handleClearFilters = () => {
    setSearchParams({})
  }

  const handleWishlistClick = (product) => {
    setWishlistMessage('')
    handleAction('ADD_TO_WISHLIST', product, async () => {
      const isWishlisted = wishlistProductIdSet.has(product.id)
      if (isWishlisted) {
        try {
          await removeWishlistItem({ productId: product.id, userId: user.id })
          setWishlistProductIdSet((currentIds) => {
            const next = new Set(currentIds)
            next.delete(product.id)
            return next
          })
          setWishlistMessage('تم حذف المنتج من المفضلة.')
        } catch (wishlistError) {
          setWishlistMessage(wishlistError.message || 'تعذر حذف المنتج من المفضلة.')
        }
      } else {
        try {
          await addWishlistItem({ productId: product.id, userId: user.id })
          setWishlistProductIdSet((currentIds) => new Set(currentIds).add(product.id))
          setWishlistMessage('تمت إضافة المنتج إلى المفضلة.')
        } catch (wishlistError) {
          setWishlistMessage(wishlistError.message || 'تعذر إضافة المنتج إلى المفضلة.')
        }
      }
    })
  }

  const handleQuickBuyClick = (product) => {
    handleAction('QUICK_BUY', product, () => {
      navigate(`/checkout/payment?quick_buy=${product.id}`)
    })
  }

  const handleAddToCartClick = (product) => {
    handleAction('ADD_TO_CART', product, async () => {
      const existingItem = cartItems.find((item) => item.product.id === product.id)
      if (existingItem) {
        try {
          await removeItem(existingItem.id)
          setWishlistMessage('تمت إزالة المنتج من حقيبة التسوق.')
        } catch (err) {
          setWishlistMessage(err.message || 'تعذر إزالة المنتج من حقيبة التسوق.')
        }
      } else {
        try {
          await addItem(product)
          setWishlistMessage('تمت إضافة المنتج إلى حقيبة التسوق.')
        } catch (err) {
          setWishlistMessage(err.message || 'تعذر إضافة المنتج إلى حقيبة التسوق.')
        }
      }
    })
  }


  // Filter products by selected categories, brands and price range
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(p.category)
    const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(p.brand)
    const matchesPrice = Number(p.price) <= maxPrice
    return matchesCategory && matchesBrand && matchesPrice
  })

  // Sort products
  const sortedProducts = useMemo(() => {
    const productsCopy = [...filteredProducts]
    if (sortBy === 'price-asc') {
      return productsCopy.sort((a, b) => Number(a.price) - Number(b.price))
    }
    if (sortBy === 'price-desc') {
      return productsCopy.sort((a, b) => Number(b.price) - Number(a.price))
    }
    if (sortBy === 'newest') {
      return productsCopy.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    }
    return productsCopy
  }, [filteredProducts, sortBy])

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / PRODUCTS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const visibleProductCount = Math.min(safePage * PRODUCTS_PER_PAGE, sortedProducts.length)
  const pagedProducts = sortedProducts.slice(0, visibleProductCount)

  // Map to the card format required by ProductCard
  const formattedProducts = pagedProducts.map(productCardFromRow)

  const handlePageChange = (page) => {
    const currentParams = Object.fromEntries(searchParams.entries())
    setSearchParams({ ...currentParams, page })
  }

  const activeFiltersCount = selectedCategories.length + selectedBrands.length + (priceParam ? 1 : 0)

  return (
    <StorefrontLayout>
      <section className="collection-page app-container">
        <h1 className="visually-hidden">{dynamicSeoTitle}</h1>
        {showMobileFilters && (
          <div className="filter-drawer-backdrop" onClick={() => setShowMobileFilters(false)} />
        )}
        <CollectionToolbar
          visibleProductCount={filteredProducts.length}
          sortBy={sortBy}
          onSortChange={handleSortChange}
          viewMode={viewMode}
          onViewModeChange={handleViewModeChange}
          activeFiltersCount={activeFiltersCount}
          onFilterToggle={() => setShowMobileFilters(true)}
        />
        <div className="collection-layout">
          <CollectionFilters
            selectedCategories={selectedCategories}
            onCategoryToggle={handleCategoryToggle}
            allBrands={allBrands}
            selectedBrands={selectedBrands}
            onBrandToggle={handleBrandToggle}
            onClearFilters={handleClearFilters}
            maxPrice={maxPrice}
            maxLimit={maxLimit}
            onPriceChange={handlePriceChange}
            isOpen={showMobileFilters}
            onClose={() => setShowMobileFilters(false)}
          />
          <div className="collection-products">
            {/* Mobile view toggle - visible only on mobile via CSS */}
            <div className="products-view-header">
              <span className="products-count-text">
                {filteredProducts.length} منتج
              </span>
              <div className="collection-view-toggle" role="group" aria-label="طريقة عرض المنتجات">
                <button
                  type="button"
                  className={`view-toggle-btn ${viewMode === 'grid' ? 'view-toggle-btn--active' : ''}`}
                  onClick={() => handleViewModeChange('grid')}
                  aria-label="عرض شبكة"
                  aria-pressed={viewMode === 'grid'}
                >
                  <span className="material-symbols-outlined">grid_view</span>
                </button>
                <button
                  type="button"
                  className={`view-toggle-btn ${viewMode === 'list' ? 'view-toggle-btn--active' : ''}`}
                  onClick={() => handleViewModeChange('list')}
                  aria-label="عرض قائمة"
                  aria-pressed={viewMode === 'list'}
                >
                  <span className="material-symbols-outlined">view_list</span>
                </button>
              </div>
            </div>
            {wishlistMessage && (
              <div className={`melano-toast${wishlistMessage.includes('تعذر') || wishlistMessage.includes('خطأ') ? ' melano-toast--error' : ''}`} role="alert">
                <span className="material-symbols-outlined melano-toast__icon">
                  {wishlistMessage.includes('تعذر') || wishlistMessage.includes('خطأ') ? 'error' : 'check_circle'}
                </span>
                <span className="melano-toast__text">{wishlistMessage}</span>
              </div>
            )}
            {isLoading ? (
              <div className={viewMode === 'list' ? 'skeleton-list' : 'skeleton-grid'}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className={`skeleton-card${viewMode === 'list' ? ' skeleton-card--list' : ''}`}>
                    <div className="skeleton-card__media skeleton-shimmer" />
                    <div className="skeleton-card__body">
                      <div className="skeleton-line skeleton-line--brand skeleton-shimmer" />
                      <div className="skeleton-line skeleton-line--title skeleton-shimmer" />
                      <div className="skeleton-line skeleton-line--price skeleton-shimmer" />
                    </div>
                    {viewMode === 'list' && (
                      <div className="skeleton-card__actions">
                        <div className="skeleton-line skeleton-line--btn skeleton-shimmer" />
                        <div className="skeleton-line skeleton-line--btn skeleton-shimmer" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : null}
            {errorMessage ? (
              <p className="text-on-surface-variant font-body-md">{errorMessage}</p>
            ) : null}
            {!isLoading && !errorMessage && filteredProducts.length === 0 ? (
              products.length === 0 ? (
                /* ─── No products in catalog at all ─── */
                <div style={{
                  display: 'grid',
                  placeItems: 'center',
                  textAlign: 'center',
                  padding: 'var(--space-12) var(--space-6)',
                  background: 'linear-gradient(135deg, var(--color-surface-container-low) 0%, var(--color-surface-container) 100%)',
                  border: '1px solid rgba(208, 197, 175, 0.25)',
                  borderRadius: 'var(--radius-lg)',
                  gap: 'var(--space-4)',
                  marginBlock: 'var(--space-6)',
                  width: '100%',
                }}>
                  <div style={{
                    width: '5rem',
                    height: '5rem',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(115,92,0,0.12) 0%, rgba(212,175,55,0.08) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid rgba(212,175,55,0.2)',
                  }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '2.25rem', color: 'var(--color-primary)' }}>
                      storefront
                    </span>
                  </div>
                  <h3 style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: 'var(--font-size-headline-sm)',
                    color: 'var(--color-primary)',
                    margin: 0,
                  }}>
                    قريباً في ميلانو
                  </h3>
                  <p style={{
                    maxWidth: '26rem',
                    fontSize: 'var(--font-size-body-md)',
                    color: 'var(--color-on-surface-variant)',
                    lineHeight: 1.7,
                    margin: 0,
                  }}>
                    نعمل على تجهيز تشكيلة حصرية من أفضل مستحضرات التجميل والعناية.
                    تابعينا قريباً لاكتشاف ما يليق بذوقك الرفيع.
                  </p>
                  <a
                    href="/"
                    className="button button--primary"
                    style={{ marginTop: 'var(--space-2)', textDecoration: 'none' }}
                  >
                    العودة للرئيسية
                  </a>
                </div>
              ) : (
                /* ─── Products exist but filters yield no matches ─── */
                <div style={{
                  display: 'grid',
                  placeItems: 'center',
                  textAlign: 'center',
                  padding: 'var(--space-10) var(--space-6)',
                  background: 'var(--color-surface-container-low)',
                  border: '1px dashed rgba(208, 197, 175, 0.35)',
                  borderRadius: 'var(--radius-lg)',
                  gap: 'var(--space-3)',
                  marginBlock: 'var(--space-6)',
                  width: '100%',
                }}>
                  <div style={{
                    width: '4.5rem',
                    height: '4.5rem',
                    borderRadius: '50%',
                    background: 'rgba(115,92,0,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px dashed rgba(212,175,55,0.3)',
                  }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>
                      filter_alt_off
                    </span>
                  </div>
                  <h3 style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: 'var(--font-size-headline-sm)',
                    color: 'var(--color-primary)',
                    margin: 0,
                  }}>
                    لا توجد نتائج مطابقة
                  </h3>
                  <p style={{
                    maxWidth: '24rem',
                    fontSize: 'var(--font-size-body-md)',
                    color: 'var(--color-on-surface-variant)',
                    lineHeight: 1.7,
                    margin: 0,
                  }}>
                    لا يوجد ما يطابق الفلاتر المحددة. جربي تعديل نطاق السعر أو إزالة بعض الفئات لرؤية المزيد من المنتجات.
                  </p>
                  <button
                    type="button"
                    className="button button--outline"
                    onClick={handleClearFilters}
                    style={{ marginTop: 'var(--space-1)' }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '1.1rem', verticalAlign: 'middle', marginLeft: '0.35rem' }}>
                      restart_alt
                    </span>
                    مسح جميع الفلاتر
                  </button>
                </div>
              )
            ) : null}
            {!isLoading && !errorMessage && filteredProducts.length > 0 ? (
              <div className={viewMode === 'list' ? 'collection-list' : 'collection-grid'}>
                {formattedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    layout={viewMode}
                    isWishlisted={wishlistProductIdSet.has(product.id)}
                    isWishlistDisabled={isLoadingSession}
                    isInCart={cartProductIdSet.has(product.id)}
                    isAddingToCart={addingProductId === product.id}
                    onQuickBuyClick={handleQuickBuyClick}
                    onWishlistClick={handleWishlistClick}
                    onAddToCartClick={handleAddToCartClick}
                  />
                ))}
              </div>
            ) : null}
            <InfiniteScrollPagination
              visibleCount={visibleProductCount}
              totalCount={sortedProducts.length}
              onLoadMore={() => handlePageChange(safePage + 1)}
            />
          </div>
        </div>
      </section>
    </StorefrontLayout>
  )
}
