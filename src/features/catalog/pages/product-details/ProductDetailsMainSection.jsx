import { ProductGallery } from '../../components/product-details/ProductGallery.jsx'
import { ProductInfoPanel } from '../../components/product-details/ProductInfoPanel.jsx'

export function ProductDetailsMainSection({
  product,
  images,
  activeImageIndex,
  onActiveImageChange,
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
  return (
    <div className="product-detail-layout" data-testid="product-details-section">
      {/* Right Column: Images Gallery */}
      <ProductGallery
        product={product}
        images={images}
        activeImageIndex={activeImageIndex}
        onActiveImageChange={onActiveImageChange}
      />

      {/* Left Column: Product Information */}
      <ProductInfoPanel
        product={product}
        quantity={quantity}
        hasDiscount={hasDiscount}
        discountPercent={discountPercent}
        currentPriceText={currentPriceText}
        originalPriceText={originalPriceText}
        addingProductId={addingProductId}
        cartProductIdSet={cartProductIdSet}
        isLoadingSession={isLoadingSession}
        isWishlistPending={isWishlistPending}
        isMainProductWishlisted={isMainProductWishlisted}
        onQuantityChange={onQuantityChange}
        onQuantityAdjust={onQuantityAdjust}
        onAddToCart={onAddToCart}
        onWishlistToggle={onWishlistToggle}
      />
    </div>
  )
}
