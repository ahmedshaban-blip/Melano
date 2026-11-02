import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../../cart/index.js'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { activeProductRows, searchProducts } from '../../catalog/index.js'
import { recordSearchEventSafely } from '../services/searchAnalyticsService.js'
import { fetchCustomerPhone, submitAvailabilityRequest } from '../../availability/index.js'
import { normalizeEgyptianPhone } from '../../availability/index.js'
import { useAuthSession } from '../../auth/index.js'
import {
  AvailabilityRequestDrawer,
  SearchResultsContent,
  SearchResultsFilters,
  SearchResultsHero,
  SearchResultsInitialEmpty,
} from '../components/search-results/index.js'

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
    updateSearchParams(searchParams, setSearchParams, { [key]: nextValues.join(','), page: '' })
  }

  const clearFilters = () => updateSearchParams(searchParams, setSearchParams, {
    category: '', brand: '', maxPrice: '', availability: '', page: '',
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
    updateSearchParams(searchParams, setSearchParams, { q: trimmed, page: '' })
  }

  const handleTagClick = (tag) => {
    setInputValue(tag)
    updateSearchParams(searchParams, setSearchParams, { q: tag, page: '' })
  }

  const handleAvailabilityChange = (value) => {
    updateSearchParams(searchParams, setSearchParams, { availability: value, page: '' })
  }

  const handleMaxPriceChange = (value) => {
    updateSearchParams(searchParams, setSearchParams, { maxPrice: Number(value) < priceLimit ? value : '', page: '' })
  }

  const handleResultClick = (productId) => {
    recordSearchEventSafely({
      eventType: 'result_clicked',
      query,
      productId,
    })
  }

  const handleAddToCart = async (product) => {
    await addItem(product)
    recordSearchEventSafely({
      eventType: 'added_to_cart',
      query,
      productId: product.id,
    })
  }

  const handleOutOfStockNotice = (productTitle) => {
    setNotice(`تم تسجيل اهتمامك بـ ${productTitle}. سنتابع التوفر يدوياً.`)
  }

  const hasNoCatalogMatches = !isLoading && !errorMessage && products.length === 0

  return (
    <>
      <section className="search-results-page app-container">
        <SearchResultsHero
          query={query}
          inputValue={inputValue}
          popularTags={popularTags}
          onInputChange={setInputValue}
          onSearchSubmit={handleSearchSubmit}
          onTagClick={handleTagClick}
        />

        {!query ? (
          <SearchResultsInitialEmpty />
        ) : (
          <div className="search-results-layout">
            <SearchResultsFilters
              allCategories={allCategories}
              allBrands={allBrands}
              categories={categories}
              brands={brands}
              availability={availability}
              maxPrice={maxPrice}
              priceLimit={priceLimit}
              onClearFilters={clearFilters}
              onToggleFilterValue={toggleFilterValue}
              onAvailabilityChange={handleAvailabilityChange}
              onMaxPriceChange={handleMaxPriceChange}
            />

            <SearchResultsContent
              notice={notice}
              isLoading={isLoading}
              errorMessage={errorMessage}
              visibleProducts={visibleProducts}
              query={query}
              cartItems={cartItems}
              addingProductId={addingProductId}
              onClearFilters={clearFilters}
              onOpenAvailabilityRequest={openAvailabilityRequest}
              hasNoCatalogMatches={hasNoCatalogMatches}
              onResultClick={handleResultClick}
              onAddToCart={handleAddToCart}
              onOutOfStockNotice={handleOutOfStockNotice}
            />
          </div>
        )}
        {isRequestFormOpen ? (
          <AvailabilityRequestDrawer
            query={query}
            requestPhone={requestPhone}
            hasConsented={hasConsented}
            requestError={requestError}
            isRequestSubmitting={isRequestSubmitting}
            onClose={() => setIsRequestFormOpen(false)}
            onSubmit={handleAvailabilitySubmit}
            onRequestPhoneChange={setRequestPhone}
            onConsentChange={setHasConsented}
          />
        ) : null}
      </section>
    </>
  )
}
