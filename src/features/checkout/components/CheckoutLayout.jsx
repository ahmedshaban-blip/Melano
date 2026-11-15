import { Link } from 'react-router-dom'

export function CheckoutLayout({ children, step }) {
  return (
    <div className="page-shell" dir="rtl">
      <header className="checkout-header app-container">
        <Link className="site-logo" to="/">
          MELANO
        </Link>
        <span>{step}</span>
      </header>
      <main className="checkout-grid checkout-grid--single app-container">
        <section>{children}</section>
      </main>
    </div>
  )
}

