import { useEffect, useRef, useState } from 'react'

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
  // Delight at the commitment moment: when an add-to-cart for this product
  // finishes, acknowledge it on the button itself for a beat instead of only
  // firing a page-level banner. Driven by the adding lifecycle so it stays
  // truthful — it never celebrates before the cart write resolves.
  const isAdding = addingProductId === product.id
  const isInCart = cartProductIdSet?.has(product.id) ?? false
  const [showConfirmed, setShowConfirmed] = useState(false)
  const wasAddingRef = useRef(false)

  useEffect(() => {
    const justFinished = wasAddingRef.current && !isAdding
    wasAddingRef.current = isAdding
    if (!justFinished || !isInCart) return undefined

    setShowConfirmed(true)
    const timeoutId = window.setTimeout(() => setShowConfirmed(false), 1900)
    return () => window.clearTimeout(timeoutId)
  }, [isAdding, isInCart])

  const addToCartUnavailable = product.quantity <= 0

  return (
    <div className="product-info">
      {product.brand && <span className="brand-eyebrow">{product.brand}</span>}
      <h1>{product.title}</h1>

      <div className="product-meta">
        {product.category && (
          <span className="category-badge">الفئة: {product.category}</span>
        )}
        {product.collection && product.collection !== product.category && (
          <span className="category-badge category-badge--muted">
            المجموعة: {product.collection}
          </span>
        )}
      </div>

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
            <button
              onClick={() => onQuantityAdjust(1)}
              /* Genuinely disabled when there is no stock at all — there is
                 nothing to add and nothing to explain. At the CEILING it stays
                 clickable so it can report the limit via the toast, and is only
                 marked `aria-disabled`; `quantity-stepper__ceiling` keeps the
                 dimmed look. */
              disabled={product.quantity <= 0}
              aria-disabled={product.quantity > 0 && quantity >= product.quantity}
              aria-label="زيادة الكمية"
              className={product.quantity > 0 && quantity >= product.quantity ? 'quantity-stepper__ceiling' : undefined}
            >
              <span className="material-symbols-outlined">add</span>
            </button>
          </div>

          <button
            className={`add-to-cart-btn${showConfirmed ? ' add-to-cart-btn--confirmed' : ''}`}
            onClick={onAddToCart}
            disabled={addToCartUnavailable || isAdding}
            aria-live="polite"
          >
            {addToCartUnavailable ? (
              'نفد من المخزون'
            ) : isAdding ? (
              <>
                <span className="btn-spinner" aria-hidden="true" />
                جاري الإضافة...
              </>
            ) : showConfirmed ? (
              <>
                <span className="material-symbols-outlined" aria-hidden="true">check</span>
                تمت الإضافة إلى السلة
              </>
            ) : (
              <>
                أضف إلى السلة
                <span className="material-symbols-outlined mirror-rtl">arrow_forward</span>
              </>
            )}
          </button>
        </div>

        {product.quantity > 0 && quantity >= product.quantity && (
          <div className="max-stock-alert">
            <span className="material-symbols-outlined" aria-hidden="true">info</span>
            <span>لقد حددت أقصى كمية متوفرة في مخزوننا حالياً.</span>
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

      {(product.description || (product.tags && product.tags.length > 0)) && (
        <div className="product-support">
          {product.description && <p className="description-text">{product.description}</p>}

          {product.tags && product.tags.length > 0 && (
            <div className="product-tags">
              {product.tags.map((tag, idx) => (
                <span key={idx}>#{tag}</span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="benefits-section">
        <div className="benefit-item">
          <span className="material-symbols-outlined" aria-hidden="true">local_shipping</span>
          <div>
            <strong>توصيل سريع</strong>
            <span>شحن إلى جميع محافظات مصر.</span>
          </div>
        </div>
        <div className="benefit-item">
          <span className="material-symbols-outlined" aria-hidden="true">verified_user</span>
          <div>
            <strong>دفع آمن</strong>
            <span>الدفع عند الاستلام أو بالتحويل عبر المحافظ الإلكترونية.</span>
          </div>
        </div>
        <div className="benefit-item">
          <span className="material-symbols-outlined" aria-hidden="true">workspace_premium</span>
          <div>
            <strong>منتجات أصلية</strong>
            <span>مستحضرات تجميل فاخرة مختارة بعناية.</span>
          </div>
        </div>
      </div>
    </div>
  )
}
