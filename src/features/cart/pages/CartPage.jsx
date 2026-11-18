import { Link, useNavigate } from 'react-router-dom'
import { QuantityStepper } from '../../../shared/ui/FormFields.jsx'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { useCart } from '../store/CartContext.jsx'
import { formatCurrency, productImageUrlFallback } from '../../catalog/index.js'
import { OptimizedImage } from '../../../shared/ui/OptimizedImage.jsx'
import { Toast } from '../../../shared/ui/Toast.jsx'

const taxAmount = 0
const paymentMethods = ['credit_card', 'account_balance_wallet', 'contactless']

function CartHeader() {
  return (
    <header className="shopping-cart-header">
      <h1>حقيبة التسوق</h1>
      <span aria-hidden="true" />
    </header>
  )
}

function CartTableHeader() {
  return null; // Removed table header for modern card list style
}

function CartLine({ cartLine, isSelected, onSelect, onRemove, onQuantityChange }) {
  const { product, quantity } = cartLine
  const lineTotal = product.price * quantity
  const secondaryText = product.brand || cartLine.detail
  const navigate = useNavigate()

  // Tapping the tile opens the product, matching the catalogue card. The guard
  // is what makes that safe here: this tile is full of controls (the selection
  // checkbox, the quantity stepper, the remove button), so a click that landed
  // on any button, link or input must not also navigate — otherwise ticking a
  // line, or nudging its quantity, would throw the shopper into a product page.
  const handleCardClick = (event) => {
    if (event.target.closest('button') || event.target.closest('a') || event.target.closest('input')) {
      return
    }
    navigate(`/product/${product.id}`)
  }

  return (
    <article
      className={`shopping-cart-line${isSelected ? ' shopping-cart-line--selected' : ''}`}
      onClick={handleCardClick}
    >
      <label className="shopping-cart-line__select">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(cartLine.id)}
        />
        <span className="shopping-cart-line__checkbox" aria-hidden="true" />
        <span className="visually-hidden">{`تحديد ${product.title}`}</span>
      </label>

      <div className="shopping-cart-line__image-frame">
        <Link to={`/product/${product.id}`} style={{ display: 'block', width: '100%', height: '100%' }}>
          <OptimizedImage className="shopping-cart-line__image" src={product.imageUrl || productImageUrlFallback()} alt={product.imageAlt} width="88" height="110" widths={[88, 176]} sizes="(max-width: 640px) 45vw, 88px" />
        </Link>
      </div>

      <div className="shopping-cart-line__content">
        <div className="shopping-cart-line__details">
          <h2>
            <Link to={`/product/${product.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
              {product.title}
            </Link>
          </h2>
          {secondaryText ? (
            <p className="shopping-cart-line__detail-text">{secondaryText}</p>
          ) : null}
        </div>

        <div className="shopping-cart-line__actions">
          <QuantityStepper
            quantity={quantity}
            onDecrease={() => onQuantityChange(cartLine.id, quantity - 1)}
            onIncrease={() => onQuantityChange(cartLine.id, quantity + 1)}
            onChange={(val) => onQuantityChange(cartLine.id, val)}
          />
          <div className="shopping-cart-line__prices-block">
            <span className="shopping-cart-line__unit-price">{formatCurrency(product.price)}</span>
            {quantity > 1 ? (
              <small className="shopping-cart-line__line-total">
                {`الإجمالي ${formatCurrency(lineTotal)}`}
              </small>
            ) : null}
          </div>
        </div>
      </div>

      <button
        type="button"
        className="shopping-cart-line__remove"
        onClick={() => onRemove(cartLine.id)}
        aria-label={`حذف ${product.title} من السلة`}
        title="حذف المنتج"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </article>
  )
}

function CartActions({ selectedCount, onSelectAll, onClearSelection }) {
  return (
    <div className="shopping-cart-actions">
      <Link to="/collection">
        <span aria-hidden="true">→</span>
        مواصلة التسوق
      </Link>
      <button type="button" onClick={onSelectAll}>
        <span aria-hidden="true">☑</span>
        تحديد الكل
      </button>
      {selectedCount > 0 ? (
        <button type="button" onClick={onClearSelection}>
          <span aria-hidden="true">↺</span>
          إلغاء التحديد ({selectedCount})
        </button>
      ) : null}
    </div>
  )
}

function SummaryRow({ label, amount, freeWhenZero = false }) {
  // A zero shipping fee means two different things and they must not look the
  // same. When the free-shipping rule waived the fee, say "مجاني" — it is good
  // news and matches the celebratory note beneath the summary. When nothing is
  // selected there is simply no order yet, so the row keeps the ordinary money
  // figure ("٠٫٠٠ ج.م.") rather than claiming a benefit that was not earned.
  const isFree = freeWhenZero && amount === 0
  return (
    <div className="shopping-cart-summary__row">
      <span>{label}</span>
      {isFree ? (
        <span style={{ color: 'var(--color-success, #1e7e34)', fontWeight: 'bold' }}>مجاني</span>
      ) : (
        <span>{formatCurrency(amount)}</span>
      )}
    </div>
  )
}

function CartSummary({ selectedItems, selectedCount, shippingCost }) {
  const { freeShippingThreshold, freeShippingActive } = useCart()
  const subtotal = selectedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const orderTotal = subtotal + shippingCost + taxAmount
  // Only a real selection can earn free shipping; an empty cart shows a plain
  // zero instead of "مجاني".
  const hasSelection = selectedCount > 0

  return (
    <aside className="shopping-cart-summary" aria-label="ملخص الطلب">
      <h2>ملخص الطلب</h2>
      <div className="shopping-cart-summary__totals">
        <div className="shopping-cart-summary__row">
          <span>المنتجات المحددة</span>
          <span>{selectedCount} منتج</span>
        </div>
        <SummaryRow label="المجموع الفرعي" amount={subtotal} />
        <SummaryRow label="مصاريف الشحن" amount={shippingCost} freeWhenZero={hasSelection} />
        <SummaryRow label="الضريبة" amount={taxAmount} />
        <div className="shopping-cart-summary__grand-total">
          <span>الإجمالي</span>
          <div>
            <strong>{formatCurrency(orderTotal)}</strong>
            <small>الأسعار تشمل ضريبة القيمة المضافة</small>
          </div>
        </div>
      </div>
      <Link
        className="shopping-cart-checkout"
        to="/checkout/payment"
        aria-disabled={selectedCount === 0}
        onClick={(event) => {
          if (selectedCount === 0) {
            event.preventDefault()
          }
        }}
      >
        {selectedCount === 0 ? 'حددي منتجات للشراء' : 'إتمام عملية الشراء'}
      </Link>
      {freeShippingActive && (
        <div className="shopping-cart-shipping-note">
          <p>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-primary)' }}>local_shipping</span>
            توصيل مجاني
          </p>
          <div className="free-shipping-progress-container" aria-hidden="true">
            <div 
              className="free-shipping-progress-bar" 
              style={{ '--shipping-progress': Math.min(subtotal / freeShippingThreshold, 1) }}
            />
          </div>
          {subtotal >= freeShippingThreshold ? (
            <span style={{ color: 'var(--color-success, #1e7e34)', fontWeight: 'bold' }}>لقد حصلت على شحن مجاني لطلبك! 🎉</span>
          ) : (
            <span>استمتع بشحن مجاني على جميع الطلبات التي تزيد عن {freeShippingThreshold} جنيه. بقي لك {freeShippingThreshold - subtotal} جنيه للحصول على شحن مجاني.</span>
          )}
        </div>
      )}
      <div className="shopping-cart-payment-methods">
        <p>نقبل الدفع عبر</p>
        <div>
          {paymentMethods.map((paymentMethod) => (
            <span className="material-symbols-outlined" key={paymentMethod} aria-hidden="true" style={{ fontSize: '24px' }}>
              {paymentMethod}
            </span>
          ))}
        </div>
      </div>
    </aside>
  )
}

export default function CartPage() {
  useSeo({
    title: 'حقيبة التسوق',
    noindex: true,
  })
  const {
    cartItems,
    selectedIds,
    selectedItems,
    isLoadingCart,
    cartError,
    cartErrorKey,
    shippingFee,
    updateQuantity,
    removeItem,
    toggleSelection,
    selectAll,
    clearSelection,
  } = useCart()

  return (
    <>
      <section className="shopping-cart-page app-container">
        <CartHeader />
        {isLoadingCart ? (
          <p className="text-on-surface-variant font-body-md">جاري تحميل حقيبة التسوق...</p>
        ) : null}
        {/* A stock/quantity error has to be seen from wherever the shopper is
            looking. This used to be a plain paragraph at the TOP of the page,
            so on a phone the `+` button on a card further down raised a message
            that rendered off-screen above it — the tap looked like it did
            nothing. The shared Toast is fixed-position, so the message is
            visible regardless of scroll. */}
        <Toast type="error" message={cartError} showKey={cartErrorKey} />
        {!isLoadingCart && cartItems.length === 0 ? (
          <div className="cart-empty-state" style={{
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            padding: 'var(--space-8) var(--space-4)',
            border: '1px dashed var(--divider-soft, rgba(210, 121, 175, 0.28))',
            background: 'var(--color-surface-container-low)',
            borderRadius: 'var(--radius-lg)',
            gap: 'var(--space-2)',
            marginBlock: 'var(--space-4)',
            width: '100%'
          }}>
            <span style={{ fontSize: '3.5rem', color: 'var(--color-primary)' }} aria-hidden="true">🛒</span>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--font-size-headline-sm)', color: 'var(--color-primary)', margin: 0 }}>
              حقيبة التسوق فارغة
            </h3>
            <p style={{ maxWidth: '24rem', fontSize: 'var(--font-size-body-md)', color: 'var(--color-on-surface-variant)', lineHeight: 1.6, margin: 0 }}>
              تبدو حقيبة التسوق الخاصة بك فارغة حالياً. تصفح مجموعتنا الحصرية واختار ما يناسبك.
            </p>
            <Link to="/collection" className="button button--primary" style={{
              marginTop: 'var(--space-2)',
              textDecoration: 'none',
              minWidth: '12rem',
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              تصفح المنتجات
            </Link>
          </div>
        ) : null}
        {!isLoadingCart && cartItems.length > 0 ? (
          <div className="shopping-cart-layout">
            <section className="shopping-cart-lines" aria-label="منتجات الحقيبة">
              <CartTableHeader />
              {cartItems.map((cartLine) => (
                <CartLine
                  key={cartLine.id}
                  cartLine={cartLine}
                  isSelected={selectedIds.has(cartLine.id)}
                  onSelect={toggleSelection}
                  onRemove={removeItem}
                  onQuantityChange={updateQuantity}
                />
              ))}
              <CartActions
                selectedCount={selectedIds.size}
                onSelectAll={selectAll}
                onClearSelection={clearSelection}
              />
            </section>
            <CartSummary
              selectedItems={selectedItems}
              selectedCount={selectedIds.size}
              shippingCost={shippingFee}
            />
          </div>
        ) : null}
      </section>
    </>
  )
}
