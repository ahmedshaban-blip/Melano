import { paymentMethods } from './cartPageConstants.js'

export function PaymentMethodsNote() {
  return (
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
  )
}
