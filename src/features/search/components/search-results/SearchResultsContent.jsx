import { ProductCard } from '../../../catalog/index.js'
import { productCardFromRow } from '../../../catalog/index.js'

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
  return (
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
            <button className="button button--secondary" type="button" onClick={onClearFilters}>مسح الفلاتر</button>
            {hasNoCatalogMatches ? <button className="button button--primary" type="button" onClick={onOpenAvailabilityRequest}>أبلغني عند توفره</button> : null}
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
                    onResultClick(product.id)
                  }
                }}
              >
                <ProductCard
                  product={product}
                  isInCart={cartItems.some((item) => item.productId === product.id)}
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
      ) : null}
    </div>
  )
}
