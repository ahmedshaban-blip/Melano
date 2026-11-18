export function ProductInfoHeader({ product }) {
  return (
    <>
      {product.brand && <span className="brand-eyebrow">{product.brand}</span>}
      <h1>{product.title}</h1>

      <div className="product-meta">
        {product.category && (
          <span className="category-badge">الفئة: {product.category}</span>
        )}
        {product.collection && product.collection !== product.category && (
          <span className="category-badge category-badge--muted">
            المجموعة: {product.collection}
          </span>
        )}
      </div>
    </>
  )
}
