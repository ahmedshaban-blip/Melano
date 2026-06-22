import { Link } from 'react-router-dom'
import { OrderSummary } from '../checkout/OrderSummary.jsx'

export function CheckoutLayout({ children, step }) {
  return (
    <div className="page-shell" dir="rtl">
      <header className="checkout-header app-container">
        <Link className="site-logo" to="/">
          MELANO
        </Link>
        <span>{step}</span>
      </header>
      <main className="checkout-grid app-container">
        <section>{children}</section>
        <OrderSummary />
      </main>
    </div>
  )
}
