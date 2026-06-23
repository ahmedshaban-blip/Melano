import { StorefrontNav } from './StorefrontNav.jsx'

export function StorefrontLayout({ children }) {
  return (
    <div className="page-shell" dir="rtl">
      <StorefrontNav />
      <main className="storefront-main">{children}</main>
      <footer className="site-footer app-container">
        © 2026 ميلانو لمستحضرات التجميل الفاخرة. جميع الحقوق محفوظة.
      </footer>
    </div>
  )
}
