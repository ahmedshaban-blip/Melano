import { cartItems } from '../../data/orders.js'
import { formatCurrency } from '../../data/products.js'

function orderSubtotal() {
  return cartItems.reduce(
    (subtotal, cartLine) => subtotal + cartLine.product.price * cartLine.quantity,
    0,
  )
}

export function OrderSummary() {
  const subtotal = orderSubtotal()

  return (
    <aside className="order-summary surface-card">
      <h2>ملخص الطلب</h2>
      {cartItems.map((cartLine) => (
        <p key={cartLine.id}>
          {cartLine.product.title} × {cartLine.quantity}
        </p>
      ))}
      <strong>{formatCurrency(subtotal)}</strong>
    </aside>
  )
}
