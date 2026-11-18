import { useMemo } from 'react'
import { SearchResultsPagination } from './SearchResultsPagination.jsx'
import { SearchResultsSkeleton } from './SearchResultsSkeleton.jsx'
import { SearchResultsEmpty } from './SearchResultsEmpty.jsx'
import { SearchResultProduct } from './SearchResultProduct.jsx'
import { useSearchResultsPagination } from '../../hooks/useSearchResultsPagination.js'

export { SEARCH_RESULTS_PAGE_SIZE } from '../../utils/searchResultsPagination.js'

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
  const { totalPages, currentPage, pageProducts, changePage, resultsStartRef } = useSearchResultsPagination({
    visibleProducts,
    isLoading,
    errorMessage,
  })
  const cartProductIds = useMemo(
    () => new Set(cartItems.map((item) => item.productId)),
    [cartItems],
  )

  return (
    <div className="search-results-content" ref={resultsStartRef}>
      {notice ? <p className="search-results-notice" role="status">{notice}</p> : null}
      {isLoading ? <p className="search-results-status">جاري البحث في منتجات ميلانو...</p> : null}
      {isLoading ? <SearchResultsSkeleton /> : null}
      {errorMessage ? <p className="search-results-status search-results-status--error">{errorMessage}</p> : null}
      {!isLoading && !errorMessage ? <p className="search-results-count">{visibleProducts.length} نتيجة مطابقة</p> : null}
      {!isLoading && !errorMessage && visibleProducts.length === 0 ? (
        <SearchResultsEmpty
          query={query}
          hasNoCatalogMatches={hasNoCatalogMatches}
          onClearFilters={onClearFilters}
          onOpenAvailabilityRequest={onOpenAvailabilityRequest}
        />
      ) : null}
      {!isLoading && !errorMessage && visibleProducts.length > 0 ? (
        <>
          <div className="search-results-grid">
            {pageProducts.map((row) => (
              <SearchResultProduct
                key={row.id}
                row={row}
                cartProductIds={cartProductIds}
                addingProductId={addingProductId}
                onResultClick={onResultClick}
                onAddToCart={onAddToCart}
                onOutOfStockNotice={onOutOfStockNotice}
              />
            ))}
          </div>
          <SearchResultsPagination currentPage={currentPage} totalPages={totalPages} onPageChange={changePage} />
        </>
      ) : null}
    </div>
  )
}
