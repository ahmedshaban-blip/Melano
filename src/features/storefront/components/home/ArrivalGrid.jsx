import { Link } from 'react-router-dom'
import { ProductCard } from '../../../catalog/index.js'
import { RevealGrid, ScrollReveal } from './homeMotion.jsx'
import { PRIORITY_CARD_COUNT } from './productSectionsConstants.js'
import { EmptyArrivalsState } from './EmptyArrivalsState.jsx'
import { HomeGridLoadingNote } from './HomeGridLoadingNote.jsx'

export function ArrivalGrid({
  products,
  isLoading,
  wishlistProductIdSet,
  isLoadingSession,
  cartProductIdSet,
  addingProductId,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick
}) {
  return (
    <section className="home-section home-section--muted">
      <div className="home-container">
        <ScrollReveal className="home-section-heading" direction="right">
          <h2>وصل حديثاً</h2>
          <Link to="/collection">عرض الكل ←</Link>
        </ScrollReveal>
        {isLoading ? (
          <HomeGridLoadingNote message="جاري تحميل المنتجات..." />
        ) : products.length === 0 ? (
          <EmptyArrivalsState />
        ) : (
          <RevealGrid className="home-arrivals-grid" direction="right">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index < PRIORITY_CARD_COUNT}
                eager={index >= PRIORITY_CARD_COUNT}
                isWishlisted={wishlistProductIdSet.has(product.id)}
                isWishlistDisabled={isLoadingSession}
                isInCart={cartProductIdSet.has(product.id)}
                isAddingToCart={addingProductId === product.id}
                onQuickBuyClick={onQuickBuyClick}
                onWishlistClick={onWishlistClick}
                onAddToCartClick={onAddToCartClick}
              />
            ))}
          </RevealGrid>
        )}
      </div>
    </section>
  )
}
