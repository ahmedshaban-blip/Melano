import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { supabase } from '../../lib/supabaseClient.js'


const primaryNavLinks = [
  { href: '/', label: 'الرئيسية', end: true },
  { href: '/collection', label: 'المنتجات' },
  { href: '/categories', label: 'الفئات' },
  { href: '/brands', label: 'العلامات التجارية' },
]

function navLinkClass({ isActive }) {
  return isActive ? 'home-nav__active' : undefined
}

export function StorefrontNav() {
  const { isLoadingSession, user } = useAuthSession()
  const { cartItems } = useCart()
  const navigate = useNavigate()
  const cartCount = cartItems.length
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setIsMobileMenuOpen(false)
    navigate('/login')
  }

  return (
    <nav className={`home-nav ${isMobileMenuOpen ? 'home-nav--open' : ''}`} aria-label="التنقل الرئيسي">
      <button
        className="home-nav__toggle"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        aria-label="قائمة التنقل"
        aria-expanded={isMobileMenuOpen}
      >
        <span className="material-symbols-outlined">
          {isMobileMenuOpen ? 'close' : 'menu'}
        </span>
      </button>

      <Link className="home-logo" to="/" onClick={() => setIsMobileMenuOpen(false)}>
        MELANO
      </Link>

      <div className={`home-nav__links ${isMobileMenuOpen ? 'home-nav__links--open' : ''}`}>
        {/* Mobile Search inside drawer */}
        <label className="home-search home-search--mobile">
          <span className="material-symbols-outlined">search</span>
          <input placeholder="بحث..." type="search" />
        </label>

        {primaryNavLinks.map((navLink) => (
          <NavLink
            className={navLinkClass}
            end={navLink.end}
            key={navLink.label}
            to={navLink.href}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            {navLink.label}
          </NavLink>
        ))}

        {/* Mobile Login/Logout inside drawer */}
        {!isLoadingSession && user ? (
          <button
            className="home-nav__mobile-login"
            type="button"
            onClick={handleLogout}
          >
            تسجيل الخروج
          </button>
        ) : (
          <Link
            className="home-nav__mobile-login"
            to="/login"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            تسجيل الدخول
          </Link>
        )}
      </div>

      <div className="home-nav__actions">
        <label className="home-search">
          <span className="material-symbols-outlined">search</span>
          <input placeholder="بحث..." type="search" />
        </label>
        <Link to="/wishlist" aria-label="المفضلة" onClick={() => setIsMobileMenuOpen(false)}>
          <span className="material-symbols-outlined">favorite</span>
        </Link>
        <Link className="home-bag-link" to="/cart" aria-label={`سلة التسوق (${cartCount})`} onClick={() => setIsMobileMenuOpen(false)}>
          <span className="material-symbols-outlined">shopping_bag</span>
          <span className="home-bag-link__count">{cartCount}</span>
        </Link>
        <Link to="/account" aria-label="حسابي" onClick={() => setIsMobileMenuOpen(false)}>
          <span className="material-symbols-outlined">person</span>
        </Link>
        {!isLoadingSession && user ? (
          <button
            className="home-login-link"
            type="button"
            onClick={handleLogout}
            style={{
              border: 0,
              background: 'transparent',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: 'inherit',
              color: 'inherit',
              padding: 0,
            }}
          >
            تسجيل الخروج
          </button>
        ) : (
          <Link className="home-login-link" to="/login" onClick={() => setIsMobileMenuOpen(false)}>
            تسجيل الدخول
          </Link>
        )}
      </div>
    </nav>
  )
}

