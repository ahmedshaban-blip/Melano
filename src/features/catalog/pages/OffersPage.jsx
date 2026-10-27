import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { cachedProductCardFromRow } from '../utils/productCardCache.js'
import { useCollectionData } from '../hooks/useCollectionData.js'
import { ALL_CATEGORIES } from '../constants/constants.js'
import { useProductListing } from '../useProductListing.js'
import { ProductListing } from '../ProductListing.jsx'

function OffersBreadcrumbs() {
  return (
    <nav className="collection-breadcrumbs" aria-label="مسار الصفحة">
      <a href="/">الرئيسية</a>
      <span aria-hidden="true">‹</span>
      <span>التخفيضات والعروض</span>
    </nav>
  )
}

function OffersEmptyState({ hasCatalogProducts, onClearFilters }) {
  if (!hasCatalogProducts) {
    return (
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
            loyalty
          </span>
        </div>
        <h3 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'var(--font-size-headline-sm)',
          color: 'var(--color-primary)',
          margin: 0,
        }}>
          لا توجد عروض متاحة حالياً
        </h3>
        <p style={{
          maxWidth: '26rem',
          fontSize: 'var(--font-size-body-md)',
          color: 'var(--color-on-surface-variant)',
          lineHeight: 1.7,
          margin: 0,
        }}>
          نعمل على تحضير أفضل العروض والتخفيضات الحصرية لك.
          تفقد صفحتنا قريباً لاكتشاف أسعار لا تُقاوَم على منتجاتك المفضلة.
        </p>
        <a
          href="/collection"
          className="button button--primary"
          style={{ marginTop: 'var(--space-2)', textDecoration: 'none' }}
        >
          تصفحي المجموعة الكاملة
        </a>
      </div>
    )
  }

  return (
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
        لا يوجد ما يطابق الفلاتر المحددة. جربي تعديل نطاق السعر أو إزالة بعض الفئات لرؤية المزيد من العروض.
      </p>
      <button
        type="button"
        className="button button--outline"
        onClick={onClearFilters}
        style={{ marginTop: 'var(--space-1)' }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: '1.1rem', verticalAlign: 'middle', marginLeft: '0.35rem' }}>
          restart_alt
        </span>
        مسح جميع الفلاتر
      </button>
    </div>
  )
}

const EMPTY_PRODUCT_ID_SET = new Set()

export default function OffersPage({ commerce = {} }) {
  useSeo({
    title: 'عروض الموسم والتخفيضات الحصرية',
    description: 'استمتعي بخصومات وتخفيضات حصرية على أفضل منتجات العناية بالبشرة والمكياج والعطور الفاخرة من ميلانو.',
    canonicalUrl: 'https://melano.store/offers',
  })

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
  const [searchParams, setSearchParams] = useSearchParams()

  const {
    products,
    isLoading,
    errorMessage,
  } = useCollectionData()

  const {
    wishlistMessage = '',
    wishlistToastType = 'success',
    wishlistProductIdSet = EMPTY_PRODUCT_ID_SET,
    cartProductIdSet = EMPTY_PRODUCT_ID_SET,
    addingProductId = null,
    isLoadingSession = false,
    handleWishlistClick,
    handleQuickBuyClick,
    handleAddToCartClick,
  } = commerce

  const offerProducts = useMemo(() => {
    return products.filter(
      (p) => p.original_price && Number(p.original_price) > Number(p.price)
    )
  }, [products])

  const discountedBrands = useMemo(() => {
    return [...new Set(offerProducts.map((p) => p.brand).filter(Boolean))].sort()
  }, [offerProducts])

  const discountedCategories = useMemo(() => {
    const categoriesInOffers = new Set(offerProducts.map((p) => p.category))
    return ALL_CATEGORIES.filter((cat) => categoriesInOffers.has(cat))
  }, [offerProducts])

  const {
    selectedCategories,
    selectedBrands,
    maxLimit,
    maxPrice,
    sortBy,
    currentPage,
    activeFiltersCount,
    filteredProducts,
    sortedProducts,
    visibleProductCount,
    pagedProducts,
    handleCategoryToggle,
    handleBrandToggle,
    handlePriceChange,
    handleSortChange,
    handleClearFilters,
    handlePageChange,
  } = useProductListing(offerProducts, searchParams, setSearchParams)

  const formattedProducts = pagedProducts.map(cachedProductCardFromRow)

  const handleLoadMore = useCallback(
    () => handlePageChange(currentPage + 1),
    [handlePageChange, currentPage],
  )

  return (
    <>
      <section className="collection-page app-container" dir="rtl">
        <h1 className="visually-hidden">عروض الموسم والتخفيضات الحصرية</h1>
        <ProductListing
          breadcrumbs={<OffersBreadcrumbs />}
          categories={discountedCategories}
          selectedCategories={selectedCategories}
          onCategoryToggle={handleCategoryToggle}
          allBrands={discountedBrands}
          selectedBrands={selectedBrands}
          onBrandToggle={handleBrandToggle}
          onClearFilters={handleClearFilters}
          maxPrice={maxPrice}
          maxLimit={maxLimit}
          onPriceChange={handlePriceChange}
          sortBy={sortBy}
          onSortChange={handleSortChange}
          viewMode={viewMode}
          onViewModeChange={handleViewModeChange}
          activeFiltersCount={activeFiltersCount}
          showMobileFilters={showMobileFilters}
          onFilterToggle={() => setShowMobileFilters(true)}
          onCloseFilters={() => setShowMobileFilters(false)}
          wishlistMessage={wishlistMessage}
          wishlistToastType={wishlistToastType}
          isLoading={isLoading}
          errorMessage={errorMessage}
          hasCatalogProducts={offerProducts.length > 0}
          filteredCount={filteredProducts.length}
          products={formattedProducts}
          wishlistProductIdSet={wishlistProductIdSet}
          cartProductIdSet={cartProductIdSet}
          addingProductId={addingProductId}
          isLoadingSession={isLoadingSession}
          onQuickBuyClick={handleQuickBuyClick}
          onWishlistClick={handleWishlistClick}
          onAddToCartClick={handleAddToCartClick}
          visibleCount={visibleProductCount}
          totalCount={sortedProducts.length}
          onLoadMore={handleLoadMore}
          renderEmpty={({ hasCatalogProducts: hasOffers, onClearFilters: onClear }) => (
            <OffersEmptyState hasCatalogProducts={hasOffers} onClearFilters={onClear} />
          )}
        />
      </section>
    </>
  )
}
