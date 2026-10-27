import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard.jsx'
import { cachedProductCardFromRow } from '../utils/productCardCache.js'

import { useCollectionData } from '../hooks/useCollectionData.js'
import { useCollectionFilters } from '../hooks/useCollectionFilters.js'
import { CollectionToolbar } from '../components/CollectionToolbar.jsx'
import { CollectionSidebar } from '../components/CollectionSidebar.jsx'
import { CollectionSkeleton } from '../components/CollectionSkeleton.jsx'
import { CollectionEmptyState } from '../components/CollectionEmptyState.jsx'
import { InfiniteScrollPagination } from '../components/InfiniteScrollPagination.jsx'
import { Toast } from '../../../shared/ui/Toast.jsx'
export { LoginRequiredWindow } from '../components/LoginRequiredWindow.jsx'

const EMPTY_PRODUCT_ID_SET = new Set()

export default function CollectionPage({ commerce = {} }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showMobileFilters, setShowMobileFilters] = useState(false)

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

  const {
    products,
    allBrands,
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

  const {
    selectedCategories,
    selectedBrands,
    maxLimit,
    maxPrice,
    sortBy,
    currentPage,
    dynamicSeoTitle,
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
  } = useCollectionFilters(products, searchParams, setSearchParams)

  const formattedProducts = pagedProducts.map(cachedProductCardFromRow)

  const handleLoadMore = useCallback(
    () => handlePageChange(currentPage + 1),
    [handlePageChange, currentPage],
  )

  return (
    <>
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
          <CollectionSidebar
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

            <Toast type={wishlistToastType} message={wishlistMessage} />

            {isLoading ? <CollectionSkeleton viewMode={viewMode} /> : null}

            {errorMessage ? (
              <p className="text-on-surface-variant font-body-md">{errorMessage}</p>
            ) : null}

            {!isLoading && !errorMessage && filteredProducts.length === 0 ? (
              <CollectionEmptyState
                hasCatalogProducts={products.length > 0}
                onClearFilters={handleClearFilters}
              />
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
              onLoadMore={handleLoadMore}
            />
          </div>
        </div>
      </section>
    </>
  )
}
