import { QuantityStepper } from './QuantityStepper.jsx'
import { AddToCartButton } from './AddToCartButton.jsx'
import { MaxStockAlert } from './MaxStockAlert.jsx'
import { WishlistToggleButton } from './WishlistToggleButton.jsx'

export function ProductPurchaseActions({
  product,
  quantity,
  isAdding,
  showConfirmed,
  addToCartUnavailable,
  isMainProductWishlisted,
  isLoadingSession,
  isWishlistPending,
  onQuantityChange,
  onQuantityAdjust,
  onAddToCart,
  onWishlistToggle,
}) {
  return (
    <>
      <div className="stepper-row">
        <QuantityStepper
          product={product}
          quantity={quantity}
          onQuantityChange={onQuantityChange}
          onQuantityAdjust={onQuantityAdjust}
        />
        <AddToCartButton
          addToCartUnavailable={addToCartUnavailable}
          isAdding={isAdding}
          showConfirmed={showConfirmed}
          onClick={onAddToCart}
        />
      </div>

      {product.quantity > 0 && quantity >= product.quantity && <MaxStockAlert />}

      <WishlistToggleButton
        product={product}
        isMainProductWishlisted={isMainProductWishlisted}
        isLoadingSession={isLoadingSession}
        isWishlistPending={isWishlistPending}
        onWishlistToggle={onWishlistToggle}
      />
    </>
  )
}
