import { useEffect } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { StorefrontNav } from './StorefrontNav.jsx'
import PWAInstallBanner from '../common/PWAInstallBanner.jsx'

export function StorefrontLayout({ children }) {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const isHomePage = pathname === '/'

  return (
    <div className="page-shell page-shell--storefront" dir="rtl">
      <StorefrontNav />
      <main className="storefront-main">{children}</main>
      {!isHomePage && (
        <footer className="site-footer app-container">
          <div>© 2026 ميلانو لمستحضرات التجميل الفاخرة. جميع الحقوق محفوظة.</div>
          <div className="site-footer__links">
            <Link to="/terms">شروط الخدمة</Link>
            <span className="site-footer__separator">|</span>
            <Link to="/privacy-policy">سياسة الخصوصية</Link>
          </div>
        </footer>
      )}
      <PWAInstallBanner />
    </div>
  )
}

