import { Link } from 'react-router-dom'
import { QuantityStepper } from '../../components/common/FormFields.jsx'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { cartItems } from '../../data/orders.js'
import { formatCurrency } from '../../data/products.js'

const shippingCost = 15
const taxAmount = 0
const paymentMethods = ['credit_card', 'account_balance_wallet', 'contactless']

function cartSubtotal() {
  return cartItems.reduce((subtotal, cartLine) => subtotal + cartLine.product.price * cartLine.quantity, 0)
}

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

function CartLine({ cartLine }) {
  const lineTotal = cartLine.product.price * cartLine.quantity

  return (
    <article className="shopping-cart-line">
      <div className="shopping-cart-line__product">
        <div className="shopping-cart-line__image-frame">
          <img src={cartLine.product.imageUrl} alt={cartLine.product.imageAlt} loading="lazy" />
        </div>
        <div className="shopping-cart-line__copy">
          <h2>{cartLine.product.title}</h2>
          <p>{cartLine.detail}</p>
          <button type="button" className="shopping-cart-line__remove">
            <span aria-hidden="true">⌫</span>
            حذف
          </button>
        </div>
      </div>
      <p className="shopping-cart-line__price">{formatCurrency(cartLine.product.price)}</p>
      <QuantityStepper quantity={cartLine.quantity} />
      <p className="shopping-cart-line__total">{formatCurrency(lineTotal)}</p>
    </article>
  )
}

function CartActions() {
  return (
    <div className="shopping-cart-actions">
      <Link to="/collection">
        <span aria-hidden="true">→</span>
        مواصلة التسوق
      </Link>
      <button type="button">
        <span aria-hidden="true">↻</span>
        تحديث الحقيبة
      </button>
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

function CartSummary() {
  const subtotal = cartSubtotal()
  const orderTotal = subtotal + shippingCost + taxAmount

  return (
    <aside className="shopping-cart-summary" aria-label="ملخص الطلب">
      <h2>ملخص الطلب</h2>
      <div className="shopping-cart-summary__totals">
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
      <Link className="shopping-cart-checkout" to="/shipping">
        إتمام عملية الشراء
      </Link>
      <div className="shopping-cart-shipping-note">
        <p>
          <span aria-hidden="true">✦</span>
          توصيل مجاني
        </p>
        <span>استمتع بشحن مجاني على جميع الطلبات التي تزيد عن 250 دولارًا. يتوفر التوصيل السريع خلال 24 ساعة.</span>
      </div>
      <div className="shopping-cart-payment-methods">
        <p>نقبل الدفع عبر</p>
        <div>
          {paymentMethods.map((paymentMethod) => (
            <span key={paymentMethod} aria-hidden="true">
              {paymentMethod}
            </span>
          ))}
        </div>
      </div>
    </aside>
  )
}

export default function CartPage() {
  return (
    <StorefrontLayout>
      <section className="shopping-cart-page app-container">
        <CartHeader />
        <div className="shopping-cart-layout">
          <section className="shopping-cart-lines" aria-label="منتجات الحقيبة">
            <CartTableHeader />
            {cartItems.map((cartLine) => (
              <CartLine cartLine={cartLine} key={cartLine.id} />
            ))}
            <CartActions />
          </section>
          <CartSummary />
        </div>
      </section>
    </StorefrontLayout>
  )
}
