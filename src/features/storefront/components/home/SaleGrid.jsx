import { Link } from 'react-router-dom'
import { ProductCard } from '../../../catalog/index.js'
import { RevealGrid, ScrollReveal } from './homeMotion.jsx'
import { SALE_CARD_HOVER } from './homeMotionConstants.js'
import { PRIORITY_CARD_COUNT } from './productSectionsConstants.js'
import { EmptySaleState } from './EmptySaleState.jsx'
import { HomeGridLoadingNote } from './HomeGridLoadingNote.jsx'

export function SaleGrid({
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
    <section className="home-section">
      <div className="home-container">
        <ScrollReveal className="home-section-heading" direction="left">
          <h2>عروض الموسم</h2>
          <Link to="/offers">تسوقي كل التخفيضات</Link>
        </ScrollReveal>
        {isLoading ? (
          <HomeGridLoadingNote message="جاري تحميل العروض..." />
        ) : products.length === 0 ? (
          <EmptySaleState />
        ) : (
          <RevealGrid className="home-sale-grid" direction="left" hoverEffect={SALE_CARD_HOVER}>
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
