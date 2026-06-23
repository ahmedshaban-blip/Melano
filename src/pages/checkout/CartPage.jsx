import { Link } from 'react-router-dom'
import { QuantityStepper } from '../../components/common/FormFields.jsx'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { formatCurrency } from '../../services/productService.js'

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
  return (
    <div className="shopping-cart-table-header" aria-hidden="true">
      <span>المنتج</span>
      <span>السعر</span>
      <span>الكمية</span>
      <span>المجموع الفرعي</span>
    </div>
  )
}

function CartLine({ cartLine, isSelected, onSelect, onRemove, onQuantityChange }) {
  const lineTotal = cartLine.product.price * cartLine.quantity

  return (
    <article className="shopping-cart-line">
      <div className="shopping-cart-line__product">
        <label className="shopping-cart-line__select">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onSelect(cartLine.id)}
          />
          <span className="shopping-cart-line__checkbox" aria-hidden="true" />
        </label>
        <div className="shopping-cart-line__image-frame">
          <img src={cartLine.product.imageUrl} alt={cartLine.product.imageAlt} loading="lazy" />
        </div>
        <div className="shopping-cart-line__copy">
          <h2>{cartLine.product.title}</h2>
          <p>{cartLine.detail}</p>
          <button
            type="button"
            className="shopping-cart-line__remove"
            onClick={() => onRemove(cartLine.id)}
            aria-label={`حذف ${cartLine.product.title} من السلة`}
            title="حذف المنتج"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4h6v2" />
            </svg>
          </button>
        </div>
      </div>
      <p className="shopping-cart-line__price">{formatCurrency(cartLine.product.price)}</p>
      <QuantityStepper
        quantity={cartLine.quantity}
        onDecrease={() => onQuantityChange(cartLine.id, cartLine.quantity - 1)}
        onIncrease={() => onQuantityChange(cartLine.id, cartLine.quantity + 1)}
        onChange={(val) => onQuantityChange(cartLine.id, val)}
      />
      <p className="shopping-cart-line__total">{formatCurrency(lineTotal)}</p>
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

function SummaryRow({ label, amount }) {
  return (
    <div className="shopping-cart-summary__row">
      <span>{label}</span>
      <span>{formatCurrency(amount)}</span>
    </div>
  )
}

function CartSummary({ selectedItems, selectedCount, shippingCost }) {
  const { freeShippingThreshold } = useCart()
  const subtotal = selectedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const orderTotal = subtotal + shippingCost + taxAmount

  return (
    <aside className="shopping-cart-summary" aria-label="ملخص الطلب">
      <h2>ملخص الطلب</h2>
      <div className="shopping-cart-summary__totals">
        <div className="shopping-cart-summary__row">
          <span>المنتجات المحددة</span>
          <span>{selectedCount} منتج</span>
        </div>
        <SummaryRow label="المجموع الفرعي" amount={subtotal} />
        <SummaryRow label="الشحن المقدر" amount={shippingCost} />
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
      <div className="shopping-cart-shipping-note">
        <p>
          <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-primary)' }}>local_shipping</span>
          توصيل مجاني
        </p>
        {subtotal >= freeShippingThreshold ? (
          <span style={{ color: '#065f46', fontWeight: 'bold' }}>لقد حصلت على شحن مجاني لطلبك! 🎉</span>
        ) : (
          <span>استمتع بشحن مجاني على جميع الطلبات التي تزيد عن {freeShippingThreshold} جنيه. بقي لك {freeShippingThreshold - subtotal} جنيه للحصول على شحن مجاني.</span>
        )}
      </div>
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
  const {
    cartItems,
    selectedIds,
    selectedItems,
    isLoadingCart,
    cartError,
    shippingFee,
    updateQuantity,
    removeItem,
    toggleSelection,
    selectAll,
    clearSelection,
  } = useCart()

  return (
    <StorefrontLayout>
      <section className="shopping-cart-page app-container">
        <CartHeader />
        {isLoadingCart ? (
          <p className="text-on-surface-variant font-body-md">جاري تحميل حقيبة التسوق...</p>
        ) : null}
        {cartError ? (
          <p style={{ color: 'var(--color-error)', marginBottom: 'var(--space-3)' }}>{cartError}</p>
        ) : null}
        {!isLoadingCart && cartItems.length === 0 ? (
          <div className="cart-empty-state" style={{
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            padding: 'var(--space-8) var(--space-4)',
            border: '1px dashed rgba(208, 197, 175, 0.4)',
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
    </StorefrontLayout>
  )
}
