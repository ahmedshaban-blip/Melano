export function ProductCardListActions({
  product,
  isInCart,
  isAddingToCart,
  isDisabled,
  cartLabel,
  onAddToCartClick,
  onQuickBuyClick,
}) {
  return (
    <div className="product-card__list-actions">
      <button
        className={`button product-card__list-add-to-cart${isInCart ? ' product-card__list-add-to-cart--in' : ''}`}
        type="button"
        aria-label={cartLabel}
        aria-disabled={isDisabled}
        disabled={isDisabled}
        onClick={() => {
          if (!isDisabled) {
            onAddToCartClick?.(product)
          }
        }}
      >
        {isAddingToCart ? (
          <span className="product-card__spinner" aria-hidden="true" style={{ width: '1rem', height: '1rem', borderTopColor: 'var(--color-on-primary)' }} />
        ) : null}
        <span>{isInCart ? 'في عربة التسوق' : isAddingToCart ? 'جاري الإضافة...' : 'أضف إلى السلة'}</span>
      </button>
      <button
        className="button product-card__list-quick-buy"
        type="button"
        onClick={() => onQuickBuyClick?.(product)}
      >
        شراء سريع
      </button>
    </div>
  )
}
