import { useEffect } from 'react'
import { useLocation, Link, Outlet } from 'react-router-dom'
import { StorefrontNav } from './StorefrontNav.jsx'
import CopyrightNotice from '../../../shared/ui/CopyrightNotice.jsx'

export function StorefrontLayout({ children }) {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const isHomePage = pathname === '/'

  return (
    <div className="page-shell page-shell--storefront" dir="rtl">
      <StorefrontNav />
      <main className="storefront-main">{children ?? <Outlet />}</main>
      {!isHomePage && (
        <footer className="site-footer app-container">
          <CopyrightNotice as="div" />
          <div className="site-footer__links">
            <Link to="/terms">شروط الخدمة</Link>
            <span className="site-footer__separator">|</span>
            <Link to="/privacy-policy">سياسة الخصوصية</Link>
          </div>
        </footer>
      )}
    </div>
  )
}

