import { useDeferredValue, useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthSession, signOut } from '../../../features/auth/index.js'
import { useCart } from '../../../features/cart/index.js'
import { productImageUrlFallback, searchProducts, searchSuggestionsFromProducts } from '../../../features/catalog/index.js'
import { prefetchOnIntent } from '../../../app/routePrefetch.js'
import { OptimizedImage } from '../../../shared/ui/OptimizedImage.jsx'

const primaryNavLinks = [
  { href: '/', label: 'الرئيسية', end: true }, { href: '/collection', label: 'المنتجات' },
  { href: '/offers', label: 'التخفيضات' }, { href: '/categories', label: 'الفئات' }, { href: '/brands', label: 'العلامات التجارية' },
]

function navLinkClass({ isActive }) { return isActive ? 'home-nav__active' : undefined }

function SuggestionGroup({ title, icon, values, onSelect }) {
  return <section className="home-search__group"><h3>{title}</h3><ul className="home-search__suggestions">{values.map((value) => <li key={value}><button type="button" onClick={() => onSelect(value)}><span className="material-symbols-outlined">{icon}</span>{value}</button></li>)}</ul></section>
}

function SearchAutocomplete({ instanceKey, isVisible, value, onChange, onFocus, suggestions, isLoading, error, onSubmit, onSelectProduct, onSelectFilter }) {
  const listboxId = useId()
  const isDropdownOpen = isVisible && value.trim().length > 0
  return (
    <form className={`home-search${instanceKey === 'mobile' ? ' home-search--mobile' : ''}`} onSubmit={onSubmit}>
      <span className="material-symbols-outlined">search</span>
      <input placeholder="ابحثي عن منتج أو علامة..." type="search" value={value} onChange={(event) => onChange(event.target.value)} onFocus={onFocus} aria-label="بحث عن المنتجات" aria-expanded={isDropdownOpen} aria-controls={isDropdownOpen ? listboxId : undefined} aria-autocomplete="list" autoComplete="off" />
      {isDropdownOpen ? <div className="home-search__dropdown" role="presentation">
        {isLoading ? <div className="home-search__status" role="status">جاري البحث...</div> : null}
        {error ? <div className="home-search__status" role="alert">{error}</div> : null}
        {!isLoading && !error ? <div id={listboxId} role="listbox" aria-label="اقتراحات البحث">
          {suggestions.products.length > 0 ? <section className="home-search__group"><h3>منتجات</h3><ul className="home-search__results">{suggestions.products.map((product) => <li key={product.id} className="home-search__result-item"><button className="home-search__result" type="button" onClick={() => onSelectProduct(product.id)}><OptimizedImage src={product.image_urls?.[0] || productImageUrlFallback()} alt={product.title} width="36" height="36" widths={[36, 72]} sizes="36px" containerStyle={{ width: '36px', height: '36px', flexShrink: 0 }} /><span className="home-search__result-copy"><span className="home-search__result-title">{product.title}</span><small>{product.brand}</small></span></button></li>)}</ul></section> : null}
          {suggestions.brands.length > 0 ? <SuggestionGroup title="علامات تجارية" icon="sell" values={suggestions.brands} onSelect={(brand) => onSelectFilter('brand', brand)} /> : null}
          {suggestions.categories.length > 0 ? <SuggestionGroup title="فئات" icon="category" values={suggestions.categories} onSelect={(category) => onSelectFilter('category', category)} /> : null}
          {suggestions.products.length === 0 && suggestions.brands.length === 0 && suggestions.categories.length === 0 ? <div className="home-search__status">لا توجد اقتراحات، جرّبي عرض كل النتائج.</div> : null}
          <button className="home-search__all-results" type="submit">عرض كل النتائج لـ «{value.trim()}»</button>
        </div> : null}
      </div> : null}
    </form>
  )
}

export function StorefrontNav() {
  const { isLoadingSession, user } = useAuthSession()
  const { cartItems = [], cartCount: contextCartCount } = useCart()
  const cartCount = contextCartCount ?? cartItems?.reduce((sum, item) => sum + (Number(item?.quantity) || 1), 0) ?? 0
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const deferredSearchValue = useDeferredValue(searchValue)
  const [activeSearchSurface, setActiveSearchSurface] = useState(null)
  const [suggestions, setSuggestions] = useState({ products: [], brands: [], categories: [] })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const navRef = useRef(null)

  useEffect(() => {
    const query = deferredSearchValue.trim()
    if (!query) return undefined

    let isCurrent = true
    const timer = window.setTimeout(async () => {
      setIsLoading(true)
      setError('')

      try {
        const products = await searchProducts(query)
        if (isCurrent) setSuggestions(searchSuggestionsFromProducts(products, query))
      } catch {
        if (isCurrent) setError('تعذر تحميل اقتراحات البحث حالياً.')
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }, 250)

    return () => {
      isCurrent = false
      window.clearTimeout(timer)
    }
  }, [deferredSearchValue])

  useEffect(() => {
    const handlePointerDown = (event) => { if (!navRef.current?.contains(event.target)) setActiveSearchSurface(null) }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  const closeSearch = () => { setActiveSearchSurface(null); setIsMobileMenuOpen(false) }
  const handleSearchChange = (nextValue) => {
    setSearchValue(nextValue)
    if (!nextValue.trim()) {
      setSuggestions({ products: [], brands: [], categories: [] })
      setError('')
      setIsLoading(false)
    }
  }
  const submitSearch = (event) => { event.preventDefault(); const query = searchValue.trim(); if (!query) return; closeSearch(); navigate(`/search?q=${encodeURIComponent(query)}`) }
  const selectProduct = (productId) => { closeSearch(); navigate(`/product/${productId}`) }
  const selectFilter = (key, value) => { closeSearch(); navigate(`/search?q=${encodeURIComponent(searchValue.trim())}&${key}=${encodeURIComponent(value)}`) }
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
      {isLoadingSession || user ? <>
        <Link className="nav-action-icon" to="/wishlist" aria-label="المفضلة"><span className="material-symbols-outlined">favorite</span></Link>
        <Link className="home-bag-link nav-action-icon" to="/cart" aria-label={`سلة التسوق (${cartCount})`}><span className="material-symbols-outlined" aria-hidden="true">shopping_bag</span><span className="home-bag-link__count">{cartCount}</span></Link>
        <Link className="nav-action-icon" to="/account" aria-label="حسابي"><span className="material-symbols-outlined">person</span></Link>
      </> : null}
      {!isLoadingSession && user ? <button className="home-login-link home-login-link--logout" type="button" onClick={handleLogout}>تسجيل الخروج</button> : <Link className="home-login-link" to="/login">تسجيل الدخول</Link>}
    </div>
  </nav>
}

