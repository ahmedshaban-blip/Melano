import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { StorefrontNav } from './StorefrontNav.jsx'

export function StorefrontLayout({ children }) {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="page-shell page-shell--storefront" dir="rtl">
      <StorefrontNav />
      <main className="storefront-main">{children}</main>
      <footer className="site-footer app-container">
        © 2026 ميلانو لمستحضرات التجميل الفاخرة. جميع الحقوق محفوظة.
      </footer>
    </div>
  )
}
