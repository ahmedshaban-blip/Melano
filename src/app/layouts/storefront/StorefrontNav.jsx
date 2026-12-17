import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthSession, signOut } from '../../../features/auth/index.js'
import { useCart } from '../../../features/cart/index.js'
import { prefetchOnIntent } from '../../../app/routePrefetch.js'
import { SearchAutocomplete } from './storefront-nav/SearchAutocomplete.jsx'
import { useStorefrontSearch } from './storefront-nav/useStorefrontSearch.js'
import { navLinkClass, primaryNavLinks } from './storefront-nav/storefrontNavLinks.js'

export function StorefrontNav() {
  const { isLoadingSession, user } = useAuthSession()
  const { cartItems = [], cartCount: contextCartCount } = useCart()
  const cartCount = contextCartCount ?? cartItems?.reduce((sum, item) => sum + (Number(item?.quantity) || 1), 0) ?? 0
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const {
    navRef,
    searchValue,
    suggestions,
    isLoading,
    error,
    activeSearchSurface,
    setActiveSearchSurface,
    handleSearchChange,
    submitSearch,
    selectProduct,
    selectFilter,
  } = useStorefrontSearch({ onCloseMobileMenu: () => setIsMobileMenuOpen(false) })

  const handleLogout = async () => { await signOut(); setIsMobileMenuOpen(false); navigate('/login') }
  const searchProps = { value: searchValue, onChange: handleSearchChange, suggestions, isLoading, error, onSubmit: submitSearch, onSelectProduct: selectProduct, onSelectFilter: selectFilter }

  return <nav ref={navRef} className={`home-nav ${isMobileMenuOpen ? 'home-nav--open' : ''}`} aria-label="التنقل الرئيسي">
    <button className="home-nav__toggle" type="button" onClick={() => setIsMobileMenuOpen((open) => !open)} aria-label="قائمة التنقل" aria-expanded={isMobileMenuOpen}><span className="material-symbols-outlined">{isMobileMenuOpen ? 'close' : 'menu'}</span></button>
    <Link className="home-logo" to="/" onClick={() => setIsMobileMenuOpen(false)}><img className="home-logo__mark" src="/favicon.png" alt="MELANO" />MELANO</Link>
    <div className={`home-nav__links ${isMobileMenuOpen ? 'home-nav__links--open' : ''}`}>
      <SearchAutocomplete instanceKey="mobile" isVisible={activeSearchSurface === 'mobile' && isMobileMenuOpen} onFocus={() => setActiveSearchSurface('mobile')} {...searchProps} />
      {primaryNavLinks.map((navLink) => (
        <NavLink
          className={navLinkClass}
          end={navLink.end}
          key={navLink.label}
          to={navLink.href}
          onClick={() => setIsMobileMenuOpen(false)}
          {...prefetchOnIntent(navLink.href)}
        >
          {navLink.label}
        </NavLink>
      ))}
      {!isLoadingSession && user ? <button className="home-nav__mobile-login" type="button" onClick={handleLogout}>تسجيل الخروج</button> : <Link className="home-nav__mobile-login" to="/login" onClick={() => setIsMobileMenuOpen(false)}>تسجيل الدخول</Link>}
    </div>
    <div className={`home-nav__actions ${!isLoadingSession && !user ? 'home-nav__actions--guest' : ''}`}>
      <SearchAutocomplete instanceKey="desktop" isVisible={activeSearchSurface === 'desktop'} onFocus={() => setActiveSearchSurface('desktop')} {...searchProps} />
      <Link className="nav-action-icon home-nav__mobile-search" to="/search" aria-label="بحث"><span className="material-symbols-outlined">search</span></Link>
      {isLoadingSession || user ? <>
        <Link className="nav-action-icon" to="/wishlist" aria-label="المفضلة"><span className="material-symbols-outlined">favorite</span></Link>
        <Link className="home-bag-link nav-action-icon" to="/cart" aria-label={`سلة التسوق (${cartCount})`}><span className="material-symbols-outlined" aria-hidden="true">shopping_bag</span><span className="home-bag-link__count">{cartCount}</span></Link>
        <Link className="nav-action-icon" to="/account" aria-label="حسابي"><span className="material-symbols-outlined">person</span></Link>
      </> : null}
      {!isLoadingSession && user ? <button className="home-login-link home-login-link--logout" type="button" onClick={handleLogout}>تسجيل الخروج</button> : <Link className="home-login-link" to="/login">تسجيل الدخول</Link>}
    </div>
  </nav>
}
