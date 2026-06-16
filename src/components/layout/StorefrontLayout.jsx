import { StorefrontNav } from './StorefrontNav.jsx'

export function StorefrontLayout({ children }) {
  return (
    <div className="page-shell" dir="rtl">
      <StorefrontNav />
      <main className="storefront-main">{children}</main>
      <footer className="site-footer app-container">Modern Italian Opulence</footer>
    </div>
  )
}
