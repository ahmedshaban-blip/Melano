import { useAddToCartConfirmation } from '../../hooks/useAddToCartConfirmation.js'
import { ProductInfoHeader } from './product-info/ProductInfoHeader.jsx'
import { ProductPriceStock } from './product-info/ProductPriceStock.jsx'
import { ProductPurchaseActions } from './product-info/ProductPurchaseActions.jsx'
import { ProductSupport } from './product-info/ProductSupport.jsx'
import { ProductBenefits } from './product-info/ProductBenefits.jsx'

export function ProductInfoPanel({
  product,
  quantity,
  hasDiscount,
  discountPercent,
  currentPriceText,
  originalPriceText,
  addingProductId,
  cartProductIdSet,
  isLoadingSession,
  isWishlistPending,
  isMainProductWishlisted,
  onQuantityChange,
  onQuantityAdjust,
  onAddToCart,
  onWishlistToggle,
}) {
  const isAdding = addingProductId === product.id
  const isInCart = cartProductIdSet?.has(product.id) ?? false
  const showConfirmed = useAddToCartConfirmation(isAdding, isInCart)
  const addToCartUnavailable = product.quantity <= 0

  return (
    <div className="product-info">
      <ProductInfoHeader product={product} />

      <ProductPriceStock
        product={product}
        hasDiscount={hasDiscount}
        discountPercent={discountPercent}
        currentPriceText={currentPriceText}
        originalPriceText={originalPriceText}
      />

      <div className="action-block">
        <ProductPurchaseActions
          product={product}
          quantity={quantity}
          isAdding={isAdding}
          showConfirmed={showConfirmed}
          addToCartUnavailable={addToCartUnavailable}
          isMainProductWishlisted={isMainProductWishlisted}
          isLoadingSession={isLoadingSession}
          isWishlistPending={isWishlistPending}
          onQuantityChange={onQuantityChange}
          onQuantityAdjust={onQuantityAdjust}
          onAddToCart={onAddToCart}
          onWishlistToggle={onWishlistToggle}
        />
      </div>

      <ProductSupport product={product} />

      <ProductBenefits />
    </div>
  )
}
