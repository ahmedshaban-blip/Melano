import { OrderSummaryItems } from './components/payment/OrderSummaryItems.jsx'
import { OrderSummaryTotals } from './components/payment/OrderSummaryTotals.jsx'
import { FreeShippingAlert } from './components/payment/FreeShippingAlert.jsx'

export default function OrderSummaryPanel({
  activeItems,
  shippingFee,
  subtotal,
  total,
  codFee,
  paymentMethod,
  freeShippingThreshold,
  discount = 0,
  paymentMethodLabel,
}) {
  return (
    <aside className="payment-summary" aria-label="ملخص الطلب">
      <h2>ملخص الطلب</h2>
      <OrderSummaryItems activeItems={activeItems} />
      <OrderSummaryTotals
        subtotal={subtotal}
        shippingFee={shippingFee}
        codFee={codFee}
        paymentMethod={paymentMethod}
        total={total}
        discount={discount}
        paymentMethodLabel={paymentMethodLabel}
      />
      {shippingFee === 0 && (
        <FreeShippingAlert freeShippingThreshold={freeShippingThreshold} />
      )}
    </aside>
  )
}
