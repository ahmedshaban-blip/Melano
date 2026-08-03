import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useSeo } from '../../hooks/useSeo.js'
import { activeProductRows, productCardFromRow, searchProducts } from '../../services/productService.js'
import { recordSearchEventSafely } from '../../services/searchAnalyticsService.js'
import { fetchCustomerPhone, submitAvailabilityRequest } from '../../services/productAvailabilityService.js'
import { normalizeEgyptianPhone } from '../../utils/phoneNumbers.js'
import { useAuthSession } from '../../hooks/useAuthSession.js'

function applyFilters(products, { categories, brands, maxPrice, availability }) {
  return products.filter((product) => {
    const matchesCategory = categories.length === 0 || categories.includes(product.category)
    const matchesBrand = brands.length === 0 || brands.includes(product.brand)
    const matchesPrice = !maxPrice || Number(product.price) <= maxPrice
    const isInStock = Number(product.quantity ?? 0) > 0
    const matchesAvailability = availability === 'in-stock'
      ? isInStock
      : availability === 'out-of-stock'
        ? !isInStock
        : true

    return matchesCategory && matchesBrand && matchesPrice && matchesAvailability
  })
}

function updateSearchParams(searchParams, setSearchParams, updates) {
  const next = new URLSearchParams(searchParams)
  Object.entries(updates).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      next.delete(key)
    } else {
      next.set(key, value)
    }
  })
  setSearchParams(next)
}

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isLoadingSession } = useAuthSession()
  const { addItem, addingProductId, cartItems } = useCart()
  const query = searchParams.get('q')?.trim() || ''
  const [products, setProducts] = useState([])
  const [loadedQuery, setLoadedQuery] = useState('')
  const [searchError, setSearchError] = useState({ query: '', message: '' })
  const [notice, setNotice] = useState('')
  const [isRequestFormOpen, setIsRequestFormOpen] = useState(false)
  const [requestPhone, setRequestPhone] = useState('')
  const [hasConsented, setHasConsented] = useState(false)
  const [requestError, setRequestError] = useState('')
  const [isRequestSubmitting, setIsRequestSubmitting] = useState(false)
  const [inputValue, setInputValue] = useState(query)

  const [popularTags, setPopularTags] = useState([])

  useEffect(() => {
    let isMounted = true

    activeProductRows()
      .then((allProducts) => {
        if (!isMounted) return

        const tags = allProducts
          .map((product) => product.title)
          .filter(Boolean)
          .slice(0, 6)
        setPopularTags(tags)
      })
      .catch((error) => {
        console.error('Failed to load popular tags:', error)
        if (isMounted) setPopularTags(['أحمر شفاه', 'سيروم', 'مرطب', 'غسول', 'كحل', 'بودرة'])
      })

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInputValue(query)
  }, [query])
  const categories = useMemo(
    () => searchParams.get('category')?.split(',').filter(Boolean) || [],
    [searchParams],
  )
  const brands = useMemo(
    () => searchParams.get('brand')?.split(',').filter(Boolean) || [],
    [searchParams],
  )
  const availability = searchParams.get('availability') || 'all'
  const maxPrice = Number(searchParams.get('maxPrice') || 0)
  const isLoading = Boolean(query) && loadedQuery !== query
  const errorMessage = searchError.query === query ? searchError.message : ''

  useSeo({
    title: query ? `نتائج البحث عن ${query}` : 'البحث',
    description: 'ابحثي في منتجات ميلانو حسب الاسم أو العلامة التجارية أو الفئة.',
    canonicalUrl: 'https://melano.store/search',
  })

  useEffect(() => {
    let isMounted = true
    if (!query) return undefined

    searchProducts(query)
      .then((results) => {
        if (isMounted) {
          setProducts(results)
          setSearchError({ query: '', message: '' })
          setLoadedQuery(query)
          recordSearchEventSafely({
            eventType: 'search_submitted',
            query,
            resultCount: results.length,
          })
          if (results.length === 0) {
            recordSearchEventSafely({
              eventType: 'zero_results',
              query,
              resultCount: 0,
            })
          }
        }
      })
      .catch((error) => {
        if (isMounted) {
          setSearchError({ query, message: error.message || 'تعذر تحميل نتائج البحث.' })
          setLoadedQuery(query)
        }
      })

    return () => { isMounted = false }
  }, [query])

  useEffect(() => {
    if (!user || !isRequestFormOpen || requestPhone) return
    fetchCustomerPhone(user.id)
      .then((phone) => setRequestPhone(phone))
      .catch(() => { })
  }, [isRequestFormOpen, requestPhone, user])

  useEffect(() => {
    if (user && searchParams.get('notify') === '1') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsRequestFormOpen(true)
      updateSearchParams(searchParams, setSearchParams, { notify: '' })
    }
  }, [searchParams, setSearchParams, user])

  const allCategories = useMemo(() => [...new Set(products.map((product) => product.category).filter(Boolean))], [products])
  const allBrands = useMemo(() => [...new Set(products.map((product) => product.brand).filter(Boolean))], [products])
  const priceLimit = useMemo(() => Math.ceil(Math.max(0, ...products.map((product) => Number(product.price))) / 100) * 100, [products])
  const visibleProducts = useMemo(() => applyFilters(products, { categories, brands, maxPrice, availability }), [products, categories, brands, maxPrice, availability])

  const toggleFilterValue = (key, currentValues, value) => {
    const nextValues = currentValues.includes(value)
      ? currentValues.filter((item) => item !== value)
      : [...currentValues, value]
    updateSearchParams(searchParams, setSearchParams, { [key]: nextValues.join(',') })
  }

  const clearFilters = () => updateSearchParams(searchParams, setSearchParams, {
    category: '', brand: '', maxPrice: '', availability: '',
  })

  const openAvailabilityRequest = () => {
    if (isLoadingSession) return
    if (!user) {
      const returnTo = `${location.pathname}${location.search}${location.search ? '&' : '?'}notify=1`
      navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`)
      return
    }
    setRequestError('')
    setIsRequestFormOpen(true)
  }

  const handleAvailabilitySubmit = async (event) => {
    event.preventDefault()
    const normalizedPhone = normalizeEgyptianPhone(requestPhone)
    if (!normalizedPhone) {
      setRequestError('أدخلي رقماً مصرياً صحيحاً مثل 01012345678.')
      return
    }
    if (!hasConsented) {
      setRequestError('يرجى الموافقة على استخدام رقمكِ للتواصل.')
      return
    }
    setIsRequestSubmitting(true)
    setRequestError('')
    try {
      await submitAvailabilityRequest({ query, phone: normalizedPhone, consented: hasConsented })
      setIsRequestFormOpen(false)
      setNotice('تم تسجيل طلبكِ. سنتواصل معكِ عند توفر المنتج.')
    } catch (error) {
      setRequestError(error.message)
    } finally {
      setIsRequestSubmitting(false)
    }
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const trimmed = inputValue.trim()
    updateSearchParams(searchParams, setSearchParams, { q: trimmed })
  }

  const handleTagClick = (tag) => {
    setInputValue(tag)
    updateSearchParams(searchParams, setSearchParams, { q: tag })
  }

  const hasNoCatalogMatches = !isLoading && !errorMessage && products.length === 0

  return (
    <StorefrontLayout>
      <section className="search-results-page app-container">
        <header className="search-results-hero">
          <p className="eyebrow-label">اكتشفي تشكيلتنا</p>
          <h1>{query ? <>نتائج البحث عن <span>« {query} »</span></> : 'ابحثي عن منتجك'}</h1>
          <p>{query ? 'تُرتب النتائج حسب صلة المطابقة، مع إظهار المنتجات المتاحة أولاً.' : 'اكتبي اسم منتج أو علامة تجارية أو فئة للبحث.'}</p>
          
          <form className="storefront-search-form" onSubmit={handleSearchSubmit}>
            <div className="storefront-search-bar">
              <input
                className="storefront-search-input"
                type="search"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="ابحثي عن مستحضرات تجميل، عناية بالبشرة..."
                required
              />
              <button className="storefront-search-btn" type="submit">
                <span className="material-symbols-outlined" aria-hidden="true">search</span>
                بحث
              </button>
            </div>
          </form>

          <div className="quick-search-tags-container">
            <span className="quick-search-title">عمليات بحث شائعة:</span>
            <div className="quick-search-tags">
              {popularTags.map((tag) => (
                <button
                  key={tag}
                  className="quick-tag"
                  type="button"
                  onClick={() => handleTagClick(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </header>

        {!query ? (
          <div className="search-results-empty">
            <span className="material-symbols-outlined" aria-hidden="true">search</span>
            <h2>ابدئي بالبحث الآن</h2>
            <p>اكتبي كلمات البحث في الحقل أعلاه أو اختاري أحد التصنيفات الشائعة للبدء.</p>
            <Link className="button button--primary" to="/collection">تصفحي كل المنتجات</Link>
          </div>
        ) : (
          <div className="search-results-layout">
            <aside className="search-results-filters" aria-label="تصفية نتائج البحث">
              <div className="search-results-filter-heading">
                <h2>تصفية النتائج</h2>
                <button type="button" onClick={clearFilters}>مسح الكل</button>
              </div>
              <fieldset>
                <legend>الفئة</legend>
                {allCategories.map((category) => (
                  <label key={category} className="collection-filter-option">
                    <input type="checkbox" checked={categories.includes(category)} onChange={() => toggleFilterValue('category', categories, category)} />
                    <span>{category}</span>
                  </label>
                ))}
              </fieldset>
              <fieldset>
                <legend>العلامة التجارية</legend>
                {allBrands.map((brand) => (
                  <label key={brand} className="collection-filter-option">
                    <input type="checkbox" checked={brands.includes(brand)} onChange={() => toggleFilterValue('brand', brands, brand)} />
                    <span>{brand}</span>
                  </label>
                ))}
              </fieldset>
              <fieldset>
                <legend>التوفر</legend>
                <label className="collection-filter-option"><input type="radio" name="availability" checked={availability === 'all'} onChange={() => updateSearchParams(searchParams, setSearchParams, { availability: '' })} /><span>الكل</span></label>
                <label className="collection-filter-option"><input type="radio" name="availability" checked={availability === 'in-stock'} onChange={() => updateSearchParams(searchParams, setSearchParams, { availability: 'in-stock' })} /><span>متوفر الآن</span></label>
                <label className="collection-filter-option"><input type="radio" name="availability" checked={availability === 'out-of-stock'} onChange={() => updateSearchParams(searchParams, setSearchParams, { availability: 'out-of-stock' })} /><span>نفد مؤقتاً</span></label>
              </fieldset>
              {priceLimit > 0 ? (
                <fieldset>
                  <legend>حتى {maxPrice || priceLimit} ج.م</legend>
                  <input className="collection-price-range" type="range" min="0" max={priceLimit} step="10" value={maxPrice || priceLimit} onChange={(event) => updateSearchParams(searchParams, setSearchParams, { maxPrice: Number(event.target.value) < priceLimit ? event.target.value : '' })} />
                </fieldset>
              ) : null}
            </aside>

            <div className="search-results-content">
              {notice ? <p className="search-results-notice" role="status">{notice}</p> : null}
              {isLoading ? <p className="search-results-status">جاري البحث في منتجات ميلانو...</p> : null}
              {errorMessage ? <p className="search-results-status search-results-status--error">{errorMessage}</p> : null}
              {!isLoading && !errorMessage ? <p className="search-results-count">{visibleProducts.length} نتيجة مطابقة</p> : null}
              {!isLoading && !errorMessage && visibleProducts.length === 0 ? (
                <div className="search-results-empty">
                  <span className="material-symbols-outlined" aria-hidden="true">search_off</span>
                  <h2>لا توجد نتائج مطابقة لـ « {query} »</h2>
                  <p>جرّبي كلمة أقصر أو امسحي بعض الفلاتر، وسنسجل هذا البحث لتحسين تشكيلتنا.</p>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button className="button button--secondary" type="button" onClick={clearFilters}>مسح الفلاتر</button>
                    {hasNoCatalogMatches ? <button className="button button--primary" type="button" onClick={openAvailabilityRequest}>أبلغني عند توفره</button> : null}
                  </div>
                </div>
              ) : null}
              {!isLoading && !errorMessage && visibleProducts.length > 0 ? (
                <div className="search-results-grid">
                  {visibleProducts.map((row) => {
                    const product = productCardFromRow(row)
                    const isOutOfStock = row.isOutOfStock
                    return (
                      <article
                        className="search-result-product"
                        key={product.id}
                        onClickCapture={(event) => {
                          if (event.target.closest('a')) {
                            recordSearchEventSafely({
                              eventType: 'result_clicked',
                              query,
                              productId: product.id,
                            })
                          }
                        }}
                      >
                        <ProductCard
                          product={product}
                          isInCart={cartItems.some((item) => item.productId === product.id)}
                          isAddingToCart={addingProductId === product.id}
                          onAddToCartClick={async () => {
                            await addItem(product)
                            recordSearchEventSafely({
                              eventType: 'added_to_cart',
                              query,
                              productId: product.id,
                            })
                          }}
                        />
                        {isOutOfStock ? (
                          <div className="search-result-product__stock">
                            <span>نفد مؤقتاً</span>
                            <button type="button" onClick={() => setNotice(`تم تسجيل اهتمامك بـ ${product.title}. سنتابع التوفر يدوياً.`)}>أخبرني عند التوفر</button>
                          </div>
                        ) : null}
                      </article>
                    )
                  })}
                </div>
              ) : null}
            </div>
          </div>
        )}
        {isRequestFormOpen ? (
          <div className="product-drawer-overlay show" onClick={() => setIsRequestFormOpen(false)}>
            <section className="product-drawer-container show" onClick={(event) => event.stopPropagation()} aria-label="طلب إبلاغ عند التوفر">
              <div className="drawer-header"><h3>أبلغيني عند التوفر</h3><button className="close-btn" type="button" onClick={() => setIsRequestFormOpen(false)}><span className="material-symbols-outlined" aria-hidden="true">close</span></button></div>
              <form className="drawer-body drawer-form" onSubmit={handleAvailabilitySubmit}>
                <p>سنتواصل معكِ عند توفر « {query} ».</p>
                <div className="form-group"><label htmlFor="availability-phone">رقم واتساب أو الهاتف</label><input id="availability-phone" className="form-input" type="tel" inputMode="tel" dir="ltr" placeholder="01012345678" value={requestPhone} onChange={(event) => setRequestPhone(event.target.value)} required /></div>
                <label className="signup-terms" htmlFor="availability-consent"><input id="availability-consent" type="checkbox" checked={hasConsented} onChange={(event) => setHasConsented(event.target.checked)} required /><span>أوافق على استخدام رقم هاتفي للتواصل معي عند توفر المنتج الذي بحثت عنه. <Link to="/privacy-policy">سياسة الخصوصية</Link></span></label>
                {requestError ? <p className="auth-form-message auth-form-message--error" role="alert">{requestError}</p> : null}
                <div className="drawer-footer"><button className="cancel-btn" type="button" onClick={() => setIsRequestFormOpen(false)}>إلغاء</button><button className="submit-btn" type="submit" disabled={isRequestSubmitting}>{isRequestSubmitting ? 'جارٍ التسجيل...' : 'تسجيل الطلب'}</button></div>
              </form>
            </section>
          </div>
        ) : null}
      </section>
    </StorefrontLayout>
  )
}
