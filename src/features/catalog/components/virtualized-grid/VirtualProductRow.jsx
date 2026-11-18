'use no memo'
// The row must render under the same no-memo contract as its virtualizer
// host (see VirtualizedProductGrid.jsx); `measureElement` is passed straight
// to `ref`, which the compiler's ref lint would otherwise reject.
import { ProductCard } from '../ProductCard.jsx'

export function VirtualProductRow({
  virtualRow,
  measureElement,
  scrollMargin,
  isListView,
  viewMode,
  products,
  columnCount,
  placeholderHeight,
  wishlistProductIdSet,
  cartProductIdSet,
  addingProductId,
  isLoadingSession,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick,
}) {
  const list = products || []
  const isPlaceholder = list.length === 0
  return (
    <div
      data-index={virtualRow.index}
      ref={measureElement}
      className={`virtual-product-row${isListView ? ' virtual-product-row--list' : ''}`}
      style={{
        transform: `translateY(${virtualRow.start - scrollMargin}px)`,
        minHeight: isPlaceholder ? placeholderHeight : undefined,
      }}
    >
      {isPlaceholder
        ? Array.from({ length: columnCount }).map((_, index) => (
            <div
              key={index}
              className={`skeleton-card skeleton-shimmer${isListView ? ' skeleton-card--list' : ''}`}
            >
              <div className="skeleton-card__media" />
              <div className="skeleton-card__body">
                <div className="skeleton-line skeleton-line--brand skeleton-shimmer" />
                <div className="skeleton-line skeleton-line--title skeleton-shimmer" />
                <div className="skeleton-line skeleton-line--price skeleton-shimmer" />
              </div>
            </div>
          ))
        : list.map((product) => (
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
              /* The first visible row is the first screenful, so load its
                 images eagerly and at high priority; everything else stays lazy. */
              priority={virtualRow.index === 0}
            />
          ))}
    </div>
  )
}
