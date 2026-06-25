import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { EmptyState } from '../common/EmptyState.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { supabase } from '../../lib/supabaseClient.js'
import { formatCurrency, productImageUrlFallback, searchProductsByTitle } from '../../services/productService.js'


const primaryNavLinks = [
  { href: '/', label: 'الرئيسية', end: true },
  { href: '/collection', label: 'المنتجات' },
  { href: '/offers', label: 'التخفيضات' },
  { href: '/categories', label: 'الفئات' },
  { href: '/brands', label: 'العلامات التجارية' },
]

function navLinkClass({ isActive }) {
  return isActive ? 'home-nav__active' : undefined
}

const searchPageSize = 10
const searchDebounceMs = 250

function mergeUniqueProducts(currentProducts, incomingProducts) {
  const productMap = new Map(currentProducts.map((product) => [product.id, product]))

  for (const product of incomingProducts) {
    productMap.set(product.id, product)
  }

  return Array.from(productMap.values())
}

function searchErrorMessage(error) {
  if (error?.message) {
    return 'تعذر تحميل نتائج البحث حالياً. يرجى المحاولة مرة أخرى.'
  }

  return 'حدث خطأ غير متوقع أثناء البحث. حاول مرة أخرى.'
}

function SearchAutocomplete({
  instanceKey,
  isVisible,
  value,
  onChange,
  onFocus,
  dropdown,
  onRetryInitial,
  onRetryLoadMore,
  onLoadMore,
  onSelect,
}) {
  const listboxId = useId()
  const isDropdownOpen = isVisible && value.trim().length > 0

  return (
    <label className={`home-search${instanceKey === 'mobile' ? ' home-search--mobile' : ''}`}>
      <span className="material-symbols-outlined">search</span>
      <input
        placeholder="بحث..."
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        aria-label="بحث عن المنتجات"
        aria-expanded={isDropdownOpen}
        aria-controls={isDropdownOpen ? listboxId : undefined}
        aria-autocomplete="list"
        autoComplete="off"
      />

      {isDropdownOpen ? (
        <div className="home-search__dropdown" role="presentation">
          {dropdown.isLoadingInitial ? (
            <div className="home-search__status" role="status">جاري البحث عن المنتجات...</div>
          ) : null}

          {!dropdown.isLoadingInitial && dropdown.initialError ? (
            <div className="home-search__feedback">
              <EmptyState
                title="تعذر تحميل النتائج"
                description={dropdown.initialError}
                icon="⚠"
              />
              <button className="button button--secondary home-search__retry" type="button" onClick={onRetryInitial}>
                إعادة المحاولة
              </button>
            </div>
          ) : null}

          {!dropdown.isLoadingInitial && !dropdown.initialError && dropdown.results.length === 0 ? (
            <div className="home-search__feedback">
              <EmptyState
                title="لا توجد نتائج"
                description="جرّب البحث باسم منتج آخر أو استخدم كلمات أقصر."
                icon="⌕"
              />
            </div>
          ) : null}

          {!dropdown.isLoadingInitial && !dropdown.initialError && dropdown.results.length > 0 ? (
            <>
              <ul className="home-search__results" id={listboxId} role="listbox" aria-label="نتائج البحث">
                {dropdown.results.map((product) => (
                  <li key={product.id} className="home-search__result-item">
                    <button
                      className="home-search__result"
                      type="button"
                      onClick={() => onSelect(product.id)}
                    >
                      <img src={product.image_urls?.[0] || productImageUrlFallback()} alt={product.title} />
                      <span className="home-search__result-copy">
                        <span className="home-search__result-title">{product.title}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              {dropdown.loadMoreError ? (
                <div className="home-search__load-more-state" role="alert">
                  <span>{dropdown.loadMoreError}</span>
                  <button className="button button--secondary home-search__retry" type="button" onClick={onRetryLoadMore}>
                    إعادة المحاولة
                  </button>
                </div>
              ) : null}

              {dropdown.hasMore ? (
                <button
                  className="button button--secondary home-search__load-more"
                  type="button"
                  onClick={onLoadMore}
                  disabled={dropdown.isLoadingMore}
                >
                  {dropdown.isLoadingMore ? 'جاري تحميل المزيد...' : 'عرض المزيد'}
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
    </label>
  )
}

export function StorefrontNav() {
  const { isLoadingSession, user } = useAuthSession()
  const { cartItems } = useCart()
  const navigate = useNavigate()
  const cartCount = cartItems.length
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [activeSearchSurface, setActiveSearchSurface] = useState(null)
  const [searchResults, setSearchResults] = useState([])
  const [searchPage, setSearchPage] = useState(0)
  const [hasMoreResults, setHasMoreResults] = useState(false)
  const [isLoadingInitialResults, setIsLoadingInitialResults] = useState(false)
  const [isLoadingMoreResults, setIsLoadingMoreResults] = useState(false)
  const [initialSearchError, setInitialSearchError] = useState('')
  const [loadMoreSearchError, setLoadMoreSearchError] = useState('')
  const searchRequestSequenceRef = useRef(0)
  const debouncedSearchValue = useRef('')
  const navRef = useRef(null)

  const resetSearchState = useCallback(() => {
    setSearchResults([])
    setSearchPage(0)
    setHasMoreResults(false)
    setIsLoadingInitialResults(false)
    setIsLoadingMoreResults(false)
    setInitialSearchError('')
    setLoadMoreSearchError('')
  }, [])

  const executeSearch = useCallback(async ({ query, page, append }) => {
    const trimmedQuery = query.trim()

    if (!trimmedQuery) {
      searchRequestSequenceRef.current += 1
      resetSearchState()
      return
    }

    const requestId = searchRequestSequenceRef.current + 1
    searchRequestSequenceRef.current = requestId

    if (append) {
      setIsLoadingMoreResults(true)
      setLoadMoreSearchError('')
    } else {
      setIsLoadingInitialResults(true)
      setInitialSearchError('')
      setLoadMoreSearchError('')
    }

    try {
      const { products, hasMore } = await searchProductsByTitle(trimmedQuery, {
        page,
        pageSize: searchPageSize,
      })

      const isStaleRequest = searchRequestSequenceRef.current !== requestId || debouncedSearchValue.current !== trimmedQuery

      if (isStaleRequest) {
        if (append) {
          setIsLoadingMoreResults(false)
        } else {
          setIsLoadingInitialResults(false)
        }

        return
      }

      setSearchResults((currentProducts) => (
        append ? mergeUniqueProducts(currentProducts, products) : products
      ))
      setSearchPage(page)
      setHasMoreResults(hasMore)
    } catch (error) {
      const isStaleRequest = searchRequestSequenceRef.current !== requestId || debouncedSearchValue.current !== trimmedQuery

      if (isStaleRequest) {
        if (append) {
          setIsLoadingMoreResults(false)
        } else {
          setIsLoadingInitialResults(false)
        }

        return
      }

      const message = searchErrorMessage(error)

      if (append) {
        setLoadMoreSearchError(message)
      } else {
        setInitialSearchError(message)
        setSearchResults([])
        setHasMoreResults(false)
        setSearchPage(0)
      }

      if (append) {
        setIsLoadingMoreResults(false)
      } else {
        setIsLoadingInitialResults(false)
      }
    } finally {
      const isLatestRequest = searchRequestSequenceRef.current === requestId && debouncedSearchValue.current === trimmedQuery

      if (isLatestRequest) {
        if (append) {
          setIsLoadingMoreResults(false)
        } else {
          setIsLoadingInitialResults(false)
        }
      }
    }
  }, [resetSearchState])

  const handleSearchValueChange = (nextValue) => {
    setSearchValue(nextValue)

    if (!nextValue.trim()) {
      debouncedSearchValue.current = ''
      searchRequestSequenceRef.current += 1
      resetSearchState()
    }
  }

  const handleMobileMenuToggle = () => {
    if (isMobileMenuOpen && activeSearchSurface === 'mobile') {
      setActiveSearchSurface(null)
    }

    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  useEffect(() => {
    const trimmedValue = searchValue.trim()

    if (!trimmedValue) {
      return undefined
    }

    const timer = window.setTimeout(() => {
      debouncedSearchValue.current = trimmedValue
      executeSearch({ query: trimmedValue, page: 0, append: false })
    }, searchDebounceMs)

    return () => {
      window.clearTimeout(timer)
    }
  }, [executeSearch, searchValue])

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) {
        setActiveSearchSurface(null)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setIsMobileMenuOpen(false)
    navigate('/login')
  }

  const handleSelectProduct = (productId) => {
    setActiveSearchSurface(null)
    setIsMobileMenuOpen(false)
    navigate(`/product/${productId}`)
  }

  const handleRetryInitialSearch = () => {
    executeSearch({ query: debouncedSearchValue.current || searchValue, page: 0, append: false })
  }

  const handleLoadMore = () => {
    if (isLoadingMoreResults || !hasMoreResults) {
      return
    }

    executeSearch({ query: debouncedSearchValue.current || searchValue, page: searchPage + 1, append: true })
  }

  const dropdownState = {
    results: searchResults,
    hasMore: hasMoreResults,
    isLoadingInitial: isLoadingInitialResults,
    isLoadingMore: isLoadingMoreResults,
    initialError: initialSearchError,
    loadMoreError: loadMoreSearchError,
  }

  return (
    <nav ref={navRef} className={`home-nav ${isMobileMenuOpen ? 'home-nav--open' : ''}`} aria-label="التنقل الرئيسي">
      <button
        className="home-nav__toggle"
        onClick={handleMobileMenuToggle}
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
        <SearchAutocomplete
          instanceKey="mobile"
          isVisible={activeSearchSurface === 'mobile' && isMobileMenuOpen}
          value={searchValue}
          onChange={handleSearchValueChange}
          onFocus={() => setActiveSearchSurface('mobile')}
          dropdown={dropdownState}
          onRetryInitial={handleRetryInitialSearch}
          onRetryLoadMore={handleLoadMore}
          onLoadMore={handleLoadMore}
          onSelect={handleSelectProduct}
        />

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

      <div className={`home-nav__actions ${!isLoadingSession && !user ? 'home-nav__actions--guest' : ''}`}>
        <SearchAutocomplete
          instanceKey="desktop"
          isVisible={activeSearchSurface === 'desktop'}
          value={searchValue}
          onChange={handleSearchValueChange}
          onFocus={() => setActiveSearchSurface('desktop')}
          dropdown={dropdownState}
          onRetryInitial={handleRetryInitialSearch}
          onRetryLoadMore={handleLoadMore}
          onLoadMore={handleLoadMore}
          onSelect={handleSelectProduct}
        />
        <Link className="nav-action-icon" to="/wishlist" aria-label="المفضلة" onClick={() => setIsMobileMenuOpen(false)}>
          <span className="material-symbols-outlined">favorite</span>
        </Link>
        <Link className="home-bag-link nav-action-icon" to="/cart" aria-label={`سلة التسوق (${cartCount})`} onClick={() => setIsMobileMenuOpen(false)}>
          <span className="material-symbols-outlined">shopping_bag</span>
          <span className="home-bag-link__count">{cartCount}</span>
        </Link>
        <Link className="nav-action-icon" to="/account" aria-label="حسابي" onClick={() => setIsMobileMenuOpen(false)}>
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

