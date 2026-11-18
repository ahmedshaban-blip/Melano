import { Toast } from '../../../../shared/ui/Toast.jsx'
import { ProductCard } from '../ProductCard.jsx'
import { CollectionSkeleton } from '../CollectionSkeleton.jsx'
import { CollectionEmptyState } from '../CollectionEmptyState.jsx'
import { InfiniteScrollPagination } from '../InfiniteScrollPagination.jsx'
import { ProductListingViewHeader } from './ProductListingViewHeader.jsx'

export function ProductListingProducts({
  filteredCount,
  viewMode,
  onViewModeChange,
  wishlistMessage,
  wishlistToastType = 'success',
  isLoading,
  errorMessage,
  hasCatalogProducts,
  onClearFilters,
  renderEmpty,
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
}) {
  return (
    <>
      <ProductListingViewHeader
        filteredCount={filteredCount}
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
      />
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
    </>
  )
}
