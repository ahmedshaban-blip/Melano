import { Link } from 'react-router-dom'
import { useCart } from '../../store/CartContext.jsx'
import { formatCurrency } from '../../../catalog/index.js'
import { taxAmount } from './cartPageConstants.js'
import { SummaryRow } from './SummaryRow.jsx'
import { FreeShippingNote } from './FreeShippingNote.jsx'
import { PaymentMethodsNote } from './PaymentMethodsNote.jsx'

export function CartSummary({ selectedItems, selectedCount, shippingCost }) {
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
        <FreeShippingNote subtotal={subtotal} freeShippingThreshold={freeShippingThreshold} />
      )}
      <PaymentMethodsNote />
    </aside>
  )
}
