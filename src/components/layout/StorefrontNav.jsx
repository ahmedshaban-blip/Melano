import { Link, NavLink } from 'react-router-dom'

const primaryNavLinks = [
  { href: '/', label: 'الرئيسية', end: true },
  { href: '/collection', label: 'المنتجات' },
  { href: '/collection', label: 'الفئات' },
  { href: '/collection', label: 'العلامات التجارية' },
]

function navLinkClass({ isActive }) {
  return isActive ? 'home-nav__active' : undefined
}

export function StorefrontNav() {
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
        <Link className="home-bag-link" to="/cart" aria-label="سلة التسوق">
          🛍
          <span>0</span>
        </Link>
        <Link to="/account" aria-label="حسابي">
          ♙
        </Link>
        <Link className="home-login-link" to="/login">
          تسجيل الدخول
        </Link>
      </div>
    </nav>
  )
}
