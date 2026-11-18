import { RelatedProductsSection } from '../../components/product-details/RelatedProductsSection.jsx'
import { ProductDetailsStatusArea } from './ProductDetailsStatusArea.jsx'
import { ProductDetailsMainSection } from './ProductDetailsMainSection.jsx'

export function ProductDetailsView({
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
  displayedStatusMessage,
  stockNoticeKey,
  formattedRelated,
  wishlistProductIdSet,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick,
}) {
  return (
    <>
      <div className="product-detail-container">
        <ProductDetailsStatusArea
          productTitle={product.title}
          displayedStatusMessage={displayedStatusMessage}
          stockNoticeKey={stockNoticeKey}
        />

        <ProductDetailsMainSection
          product={product}
          images={images}
          activeImageIndex={activeImageIndex}
          onActiveImageChange={onActiveImageChange}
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

        {/* Related Products Grid */}
        <RelatedProductsSection
          relatedProducts={formattedRelated}
          wishlistProductIdSet={wishlistProductIdSet}
          cartProductIdSet={cartProductIdSet}
          addingProductId={addingProductId}
          isLoadingSession={isLoadingSession}
          onQuickBuyClick={onQuickBuyClick}
          onWishlistClick={onWishlistClick}
          onAddToCartClick={onAddToCartClick}
        />
      </div>
    </>
  )
}
