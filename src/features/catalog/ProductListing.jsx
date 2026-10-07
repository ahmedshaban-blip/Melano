import { ProductCard } from '../../components/product/ProductCard.jsx'
import { Toast } from '../../components/common/Toast.jsx'
import { CollectionToolbar } from '../../pages/storefront/collection/components/CollectionToolbar.jsx'
import { CollectionSidebar } from '../../pages/storefront/collection/components/CollectionSidebar.jsx'
import { CollectionSkeleton } from '../../pages/storefront/collection/components/CollectionSkeleton.jsx'
import { CollectionEmptyState } from '../../pages/storefront/collection/components/CollectionEmptyState.jsx'
import { InfiniteScrollPagination } from '../../pages/storefront/collection/components/InfiniteScrollPagination.jsx'

export function ProductListing({
  breadcrumbs,
  categories,
  selectedCategories,
  onCategoryToggle,
  allBrands,
  selectedBrands,
  onBrandToggle,
  onClearFilters,
  maxPrice,
  maxLimit,
  onPriceChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  activeFiltersCount,
  showMobileFilters,
  onFilterToggle,
  onCloseFilters,
  wishlistMessage,
  wishlistToastType = 'success',
  isLoading,
  errorMessage,
  hasCatalogProducts,
  filteredCount,
  products,
  wishlistProductIdSet,
  cartProductIdSet,
  addingProductId,
  isLoadingSession,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick,
  visibleCount,
  totalCount,
  onLoadMore,
  renderEmpty,
}) {
  return (
    <>
      {showMobileFilters && (
        <div className="filter-drawer-backdrop" onClick={onCloseFilters} />
      )}
      <CollectionToolbar
        sortBy={sortBy}
        onSortChange={onSortChange}
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
        activeFiltersCount={activeFiltersCount}
        onFilterToggle={onFilterToggle}
        breadcrumbs={breadcrumbs}
      />
      <div className="collection-layout">
        <CollectionSidebar
          categories={categories}
          selectedCategories={selectedCategories}
          onCategoryToggle={onCategoryToggle}
          allBrands={allBrands}
          selectedBrands={selectedBrands}
          onBrandToggle={onBrandToggle}
          onClearFilters={onClearFilters}
          maxPrice={maxPrice}
          maxLimit={maxLimit}
          onPriceChange={onPriceChange}
          isOpen={showMobileFilters}
          onClose={onCloseFilters}
        />
        <div className="collection-products">
          <div className="products-view-header">
            <span className="products-count-text">
              {filteredCount} منتج
            </span>
            <div className="collection-view-toggle" role="group" aria-label="طريقة عرض المنتجات">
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
          <Toast type={wishlistToastType} message={wishlistMessage} />
          {isLoading ? <CollectionSkeleton viewMode={viewMode} /> : null}
          {errorMessage ? (
            <p className="text-on-surface-variant font-body-md">{errorMessage}</p>
          ) : null}
          {!isLoading && !errorMessage && filteredCount === 0 ? (
            renderEmpty ? (
              renderEmpty({ hasCatalogProducts, onClearFilters })
            ) : (
              <CollectionEmptyState
                hasCatalogProducts={hasCatalogProducts}
                onClearFilters={onClearFilters}
              />
            )
          ) : null}
          {!isLoading && !errorMessage && filteredCount > 0 ? (
            <div className={viewMode === 'list' ? 'collection-list' : 'collection-grid'}>
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  layout={viewMode}
                  isWishlisted={wishlistProductIdSet.has(product.id)}
                  isWishlistDisabled={isLoadingSession}
                  isInCart={cartProductIdSet.has(product.id)}
                  isAddingToCart={addingProductId === product.id}
                  onQuickBuyClick={onQuickBuyClick}
                  onWishlistClick={onWishlistClick}
                  onAddToCartClick={onAddToCartClick}
                />
              ))}
            </div>
          ) : null}
          <InfiniteScrollPagination
            visibleCount={visibleCount}
            totalCount={totalCount}
            onLoadMore={onLoadMore}
          />
        </div>
      </div>
    </>
  )
}
