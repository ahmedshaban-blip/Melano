import { memo } from 'react'
import { useNavigate } from 'react-router-dom'
import { productUrlPath } from '../../../shared/utils/productSlug.js'
import { ProductCardView } from './product-card/ProductCardView.jsx'

export const ProductCard = memo(function ProductCard({
  product,
  isWishlisted = false,
  isWishlistDisabled = false,
  isInCart = false,
  isAddingToCart = false,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick,
  onRemoveFromWishlistClick,
  layout = 'grid',
  priority = false,
  eager = false,
}) {
  const navigate = useNavigate()
  const wishlistLabel = isWishlisted
    ? (product?.title ? `حذف ${product.title} من المفضلة` : 'حذف من المفضلة')
    : 'أضيفي للمفضلة'
  const cartLabel = isInCart ? 'في الحقيبة' : 'أضيفي إلى عربة التسوق'
  const isDisabled = isAddingToCart

  const handleCardClick = (e) => {
    // If the click is on an interactive element (button, link, or their children), do not navigate
    if (e.target.closest('button') || e.target.closest('a')) {
      return
    }
    navigate(productUrlPath(product))
  }

  return (
    <ProductCardView
      product={product}
      layout={layout}
      priority={priority}
      eager={eager}
      isWishlisted={isWishlisted}
      isWishlistDisabled={isWishlistDisabled}
      isAddingToCart={isAddingToCart}
      isInCart={isInCart}
      isDisabled={isDisabled}
      wishlistLabel={wishlistLabel}
      cartLabel={cartLabel}
      onWishlistClick={onWishlistClick}
      onRemoveFromWishlistClick={onRemoveFromWishlistClick}
      onAddToCartClick={onAddToCartClick}
      onQuickBuyClick={onQuickBuyClick}
      onCardClick={handleCardClick}
    />
  )
})
