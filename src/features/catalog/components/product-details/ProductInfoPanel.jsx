export function ProductInfoPanel({
  product,
  quantity,
  hasDiscount,
  discountPercent,
  currentPriceText,
  originalPriceText,
  addingProductId,
  isLoadingSession,
  isWishlistPending,
  isMainProductWishlisted,
  onQuantityChange,
  onQuantityAdjust,
  onAddToCart,
  onWishlistToggle,
}) {
  return (
    <div className="product-info">
      {product.brand && <span className="brand-eyebrow">{product.brand}</span>}
      <h1>{product.title}</h1>

      <div className="product-meta" style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
        {product.category && (
          <span className="category-badge">الفئة: {product.category}</span>
        )}
        {product.collection && (
          <span className="category-badge" style={{ background: 'var(--color-surface-container-high)', border: '1px solid var(--color-outline-variant)' }}>
            المجموعة: {product.collection}
          </span>
        )}

      </div>

      <div className="price-summary">
        <span className="current-price">{currentPriceText}</span>
        {hasDiscount && (
          <>
            <span className="original-price">{originalPriceText}</span>
            <span className="discount-badge">خصم {discountPercent}%</span>
          </>
        )}
      </div>

      {product.description && <p className="description-text">{product.description}</p>}

      {product.tags && product.tags.length > 0 && (
        <div className="product-tags" style={{ display: 'flex', gap: 'var(--space-1)', flexWrap: 'wrap', marginTop: 'var(--space-1)' }}>
          {product.tags.map((tag, idx) => (
            <span key={idx} style={{
              fontSize: 'var(--font-size-label-sm)',
              color: 'var(--color-primary)',
              background: 'rgba(115, 92, 0, 0.05)',
              padding: '0.1rem 0.5rem',
              borderRadius: 'var(--radius-sm)'
            }}>
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="product-stock" style={{ fontSize: 'var(--font-size-label-md)', color: product.quantity <= 0 ? 'var(--color-error, #ba1a1a)' : product.quantity < 5 ? 'var(--color-primary)' : 'var(--color-on-surface-variant)', fontWeight: 600 }}>
        {product.quantity <= 0 ? (
          'نفد من المخزون'
        ) : product.quantity < 5 ? (
          `مخزون محدود للغاية: متبقي ${product.quantity} قطع فقط!`
        ) : (
          'متوفر في المخزون'
        )}
      </div>

      <div className="action-block">
        <div className="stepper-row">
          <div className="quantity-stepper">
            <button onClick={() => onQuantityAdjust(-1)} disabled={product.quantity <= 0 || quantity <= 1} aria-label="تقليل الكمية">
              <span className="material-symbols-outlined">remove</span>
            </button>
            <input
              type="number"
              value={quantity}
              onChange={(e) => onQuantityChange(e.target.value)}
              min="1"
              max={product.quantity}
              disabled={product.quantity <= 0}
              aria-label="الكمية المطلوب شراؤها"
            />
            <button onClick={() => onQuantityAdjust(1)} disabled={product.quantity <= 0 || quantity >= product.quantity} aria-label="زيادة الكمية">
              <span className="material-symbols-outlined">add</span>
            </button>
          </div>

          <button
            className="add-to-cart-btn"
            onClick={onAddToCart}
            disabled={product.quantity <= 0 || addingProductId === product.id}
          >
            {product.quantity <= 0 ? (
              'نفد من المخزون'
            ) : addingProductId === product.id ? (
              'جاري الإضافة...'
            ) : (
              <>
                أضف إلى السلة
                <span className="material-symbols-outlined mirror-rtl">arrow_forward</span>
              </>
            )}
          </button>
        </div>

        {product.quantity > 0 && quantity >= product.quantity && (
          <div style={{
            fontSize: 'var(--font-size-label-sm)',
            color: 'var(--color-primary)',
            marginTop: '0.25rem',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }} className="max-stock-alert">
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>info</span>
            لقد حددت أقصى كمية متوفرة في مخزوننا حالياً.
          </div>
        )}

        <button
          className={`wishlist-btn${isMainProductWishlisted ? ' wishlist-btn--active' : ''}`}
          onClick={onWishlistToggle}
          disabled={isLoadingSession || isWishlistPending}
          aria-label={isMainProductWishlisted ? `حذف ${product.title} من المفضلة` : `إضافة ${product.title} إلى المفضلة`}
          aria-pressed={isMainProductWishlisted}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: isMainProductWishlisted ? "'FILL' 1" : "'FILL' 0" }}>
            favorite
          </span>
          {isMainProductWishlisted ? 'موجود في قائمة المفضلة' : 'أضف إلى قائمة المفضلة'}
        </button>
      </div>
    </div>
  )
}
