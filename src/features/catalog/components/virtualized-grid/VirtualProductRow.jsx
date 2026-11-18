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
  wishlistProductIdSet,
  cartProductIdSet,
  addingProductId,
  isLoadingSession,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick,
}) {
  return (
    <div
      data-index={virtualRow.index}
      ref={measureElement}
      className={`virtual-product-row${isListView ? ' virtual-product-row--list' : ''}`}
      style={{ transform: `translateY(${virtualRow.start - scrollMargin}px)` }}
    >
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
          /* The first visible row is the first screenful, so load its
             images eagerly and at high priority; everything else stays lazy.
             Without this no product image was high-priority, so the
             above-the-fold ones queued behind every other request. */
          priority={virtualRow.index === 0}
        />
      ))}
    </div>
  )
}
