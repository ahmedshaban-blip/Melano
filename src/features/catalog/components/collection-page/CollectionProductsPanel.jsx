import { Toast } from '../../../../shared/ui/Toast.jsx'
import { CollectionSkeleton } from '../CollectionSkeleton.jsx'
import { CollectionEmptyState } from '../CollectionEmptyState.jsx'
import { VirtualizedProductGrid } from '../VirtualizedProductGrid.jsx'
import { ProductListingViewHeader } from '../product-listing/ProductListingViewHeader.jsx'

export function CollectionProductsPanel({
  filteredCount,
  viewMode,
  onViewModeChange,
  commerce,
  isLoading,
  errorMessage,
  hasCatalogProducts,
  onClearFilters,
  products,
  totalCount,
  onLoadMore,
}) {
  return (
    <>
      <ProductListingViewHeader
        filteredCount={filteredCount}
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
      />

      <Toast type={commerce.wishlistToastType} message={commerce.wishlistMessage} />

      {isLoading ? <CollectionSkeleton viewMode={viewMode} /> : null}

      {errorMessage ? (
        <p className="text-on-surface-variant font-body-md">{errorMessage}</p>
      ) : null}

      {!isLoading && !errorMessage && filteredCount === 0 ? (
        <CollectionEmptyState
          hasCatalogProducts={hasCatalogProducts}
          onClearFilters={onClearFilters}
        />
      ) : null}

      {!isLoading && !errorMessage && filteredCount > 0 ? (
        <VirtualizedProductGrid
          products={products}
          viewMode={viewMode}
          wishlistProductIdSet={commerce.wishlistProductIdSet}
          cartProductIdSet={commerce.cartProductIdSet}
          addingProductId={commerce.addingProductId}
          isLoadingSession={commerce.isLoadingSession}
          onQuickBuyClick={commerce.handleQuickBuyClick}
          onWishlistClick={commerce.handleWishlistClick}
          onAddToCartClick={commerce.handleAddToCartClick}
          totalCount={totalCount}
          onLoadMore={onLoadMore}
        />
      ) : null}
    </>
  )
}
