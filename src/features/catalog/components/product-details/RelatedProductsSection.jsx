import { ProductCard } from '../ProductCard.jsx'

export function RelatedProductsSection({
  relatedProducts,
  wishlistProductIdSet,
  cartProductIdSet,
  addingProductId,
  isLoadingSession,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick,
}) {
  if (relatedProducts.length <= 0) return null

  return (
    <div className="related-products-wrapper" data-testid="related-products-section">
      <h2>قد يعجبك أيضاً</h2>
      <div className="related-grid">
        {relatedProducts.map((relatedProd) => (
          <ProductCard
            key={relatedProd.id}
            product={relatedProd}
            isWishlisted={wishlistProductIdSet.has(relatedProd.id)}
            isWishlistDisabled={isLoadingSession}
            isInCart={cartProductIdSet.has(relatedProd.id)}
            isAddingToCart={addingProductId === relatedProd.id}
            onQuickBuyClick={onQuickBuyClick}
            onWishlistClick={onWishlistClick}
            onAddToCartClick={onAddToCartClick}
          />
        ))}
      </div>
    </div>
  )
}
