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

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <nav className="home-nav" aria-label="التنقل الرئيسي">
      <Link className="home-logo" to="/">
        MILANO
      </Link>
      <div className="home-nav__links">
        {primaryNavLinks.map((navLink) => (
          <NavLink className={navLinkClass} end={navLink.end} key={navLink.label} to={navLink.href}>
            {navLink.label}
          </NavLink>
        ))}
      </div>
      <div className="home-nav__actions">
        <label className="home-search">
          <span aria-hidden="true">⌕</span>
          <input placeholder="بحث..." type="search" />
        </label>
        <Link to="/wishlist" aria-label="المفضلة">
          ♡
        </Link>
        <Link className="home-bag-link" to="/cart" aria-label={`سلة التسوق (${cartCount})`}>
          🛍
          <span>{cartCount}</span>
        </Link>
        <Link to="/account" aria-label="حسابي">
          ♙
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
          <Link className="home-login-link" to="/login">
            تسجيل الدخول
          </Link>
        )}
      </div>
    </nav>
  )
}
