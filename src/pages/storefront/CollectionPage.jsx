import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { productCardFromRow } from '../../services/productService.js'

import { useCollectionData } from './collection/hooks/useCollectionData.js'
import { useCollectionFilters } from './collection/hooks/useCollectionFilters.js'
import { CollectionToolbar } from './collection/components/CollectionToolbar.jsx'
import { CollectionSidebar } from './collection/components/CollectionSidebar.jsx'
import { CollectionSkeleton } from './collection/components/CollectionSkeleton.jsx'
import { CollectionEmptyState } from './collection/components/CollectionEmptyState.jsx'
import { InfiniteScrollPagination } from './collection/components/InfiniteScrollPagination.jsx'
export { LoginRequiredWindow } from './collection/components/LoginRequiredWindow.jsx'

export default function CollectionPage() {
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
    wishlistMessage,
    wishlistProductIdSet,
    cartProductIdSet,
    addingProductId,
    isLoadingSession,
    handleWishlistClick,
    handleQuickBuyClick,
    handleAddToCartClick,
  } = useCollectionData()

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

  const formattedProducts = pagedProducts.map(productCardFromRow)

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

            {wishlistMessage && (
              <div className={`melano-toast${wishlistMessage.includes('تعذر') || wishlistMessage.includes('خطأ') ? ' melano-toast--error' : ''}`} role="alert">
                <span className="material-symbols-outlined melano-toast__icon">
                  {wishlistMessage.includes('تعذر') || wishlistMessage.includes('خطأ') ? 'error' : 'check_circle'}
                </span>
                <span className="melano-toast__text">{wishlistMessage}</span>
              </div>
            )}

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
              onLoadMore={() => handlePageChange(currentPage + 1)}
            />
          </div>
        </div>
      </section>
    </StorefrontLayout>
  )
}
