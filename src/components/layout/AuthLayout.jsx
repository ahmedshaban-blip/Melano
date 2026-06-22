import { Link } from 'react-router-dom'

export function AuthLayout({ children, title }) {
  return (
    <main className="auth-layout" dir="rtl">
      <section className="auth-editorial">
        <Link className="site-logo" to="/">
          MELANO
        </Link>
        <h1>{title}</h1>
        <p>تجربة شخصية راقية لعالم ميلانو للعناية والجمال.</p>
      </section>
      <section className="auth-panel surface-card">{children}</section>
    </main>
  )
}
