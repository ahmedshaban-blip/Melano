import { ProductCard } from '../../../catalog/index.js'
import { productCardFromRow } from '../../../catalog/index.js'

export function SearchResultProduct({
  row,
  cartProductIds,
  addingProductId,
  onResultClick,
  onAddToCart,
  onOutOfStockNotice,
}) {
  const product = productCardFromRow(row)
  const isOutOfStock = row.isOutOfStock

  return (
    <article
      className="search-result-product"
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
}
