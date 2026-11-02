import { useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../../../catalog/index.js'
import { productCardFromRow } from '../../../catalog/index.js'
import { SearchResultsPagination } from './SearchResultsPagination.jsx'

export const SEARCH_RESULTS_PAGE_SIZE = 12

function parsePage(value) {
  return /^\d+$/.test(value || '') ? Math.max(1, Number(value)) : 1
}

function SearchResultsSkeleton() {
  return (
    <div className="search-results-grid search-results-skeleton" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <div className="skeleton-card" key={index} aria-hidden="true">
          <div className="skeleton-card__media skeleton-shimmer" />
          <div className="skeleton-card__body">
            <div className="skeleton-line skeleton-line--brand skeleton-shimmer" />
            <div className="skeleton-line skeleton-line--title skeleton-shimmer" />
            <div className="skeleton-line skeleton-line--price skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function SearchResultsContent({
  notice,
  isLoading,
  errorMessage,
  visibleProducts,
  query,
  cartItems,
  addingProductId,
  onClearFilters,
  onOpenAvailabilityRequest,
  hasNoCatalogMatches,
  onResultClick,
  onAddToCart,
  onOutOfStockNotice,
}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const resultsStartRef = useRef(null)
  const totalPages = Math.max(1, Math.ceil(visibleProducts.length / SEARCH_RESULTS_PAGE_SIZE))
  const pageParam = searchParams.get('page')
  const currentPage = Math.min(parsePage(pageParam), totalPages)
  const pageStart = (currentPage - 1) * SEARCH_RESULTS_PAGE_SIZE
  const pageProducts = visibleProducts.slice(pageStart, pageStart + SEARCH_RESULTS_PAGE_SIZE)
  const cartProductIds = useMemo(
    () => new Set(cartItems.map((item) => item.productId)),
    [cartItems],
  )

  useEffect(() => {
    if (isLoading || errorMessage || !pageParam || pageParam === String(currentPage)) return
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('page', String(currentPage))
    setSearchParams(nextParams, { replace: true, preventScrollReset: true })
  }, [currentPage, errorMessage, isLoading, pageParam, searchParams, setSearchParams])

  const changePage = (page) => {
    const nextPage = Math.min(Math.max(page, 1), totalPages)
    if (nextPage === currentPage) return
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('page', String(nextPage))
    setSearchParams(nextParams, { preventScrollReset: true })
    window.requestAnimationFrame(() => {
      resultsStartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <div className="search-results-content" ref={resultsStartRef}>
      {notice ? <p className="search-results-notice" role="status">{notice}</p> : null}
      {isLoading ? <p className="search-results-status">جاري البحث في منتجات ميلانو...</p> : null}
      {isLoading ? <SearchResultsSkeleton /> : null}
      {errorMessage ? <p className="search-results-status search-results-status--error">{errorMessage}</p> : null}
      {!isLoading && !errorMessage ? <p className="search-results-count">{visibleProducts.length} نتيجة مطابقة</p> : null}
      {!isLoading && !errorMessage && visibleProducts.length === 0 ? (
        <div className="search-results-empty">
          <span className="material-symbols-outlined" aria-hidden="true">search_off</span>
          <h2>لا توجد نتائج مطابقة لـ « {query} »</h2>
          <p>جرّبي كلمة أقصر أو امسحي بعض الفلاتر، وسنسجل هذا البحث لتحسين تشكيلتنا.</p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="button button--secondary" type="button" onClick={onClearFilters}>مسح الفلاتر</button>
            {hasNoCatalogMatches ? <button className="button button--primary" type="button" onClick={onOpenAvailabilityRequest}>أبلغني عند توفره</button> : null}
          </div>
        </div>
      ) : null}
      {!isLoading && !errorMessage && visibleProducts.length > 0 ? (
        <>
          <div className="search-results-grid">
          {pageProducts.map((row) => {
            const product = productCardFromRow(row)
            const isOutOfStock = row.isOutOfStock
            return (
              <article
                className="search-result-product"
                key={product.id}
                onClickCapture={(event) => {
                  if (event.target.closest('a')) {
                    onResultClick(product.id)
                  }
                }}
              >
                <ProductCard
                  product={product}
                  isInCart={cartProductIds.has(product.id)}
                  isAddingToCart={addingProductId === product.id}
                  onAddToCartClick={() => onAddToCart(product)}
                />
                {isOutOfStock ? (
                  <div className="search-result-product__stock">
                    <span>نفد مؤقتاً</span>
                    <button type="button" onClick={() => onOutOfStockNotice(product.title)}>أخبرني عند التوفر</button>
                  </div>
                ) : null}
              </article>
            )
          })}
          </div>
          <SearchResultsPagination currentPage={currentPage} totalPages={totalPages} onPageChange={changePage} />
        </>
      ) : null}
    </div>
  )
}
