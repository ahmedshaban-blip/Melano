export function ProductPriceStock({
  product,
  hasDiscount,
  discountPercent,
  currentPriceText,
  originalPriceText,
}) {
  return (
    <div className="purchase-summary">
      <div className="price-summary">
        <span className="current-price">{currentPriceText}</span>
        {hasDiscount && (
          <>
            <span className="original-price">{originalPriceText}</span>
            <span className="discount-badge">خصم {discountPercent}%</span>
          </>
        )}
      </div>

      <div className={`product-stock${product.quantity <= 0 ? ' product-stock--out' : product.quantity < 5 ? ' product-stock--low' : ''}`}>
        {product.quantity <= 0 ? (
          'نفد من المخزون'
        ) : product.quantity < 5 ? (
          `مخزون محدود للغاية: متبقي ${product.quantity} قطع فقط!`
        ) : (
          'متوفر في المخزون'
        )}
      </div>
    </div>
  )
}
