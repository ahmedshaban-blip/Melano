export function ProductSupport({ product }) {
  if (!(product.description || (product.tags && product.tags.length > 0))) return null

  return (
    <div className="product-support">
      {product.description && <p className="description-text">{product.description}</p>}

      {product.tags && product.tags.length > 0 && (
        <div className="product-tags">
          {product.tags.map((tag, idx) => (
            <span key={idx}>#{tag}</span>
          ))}
        </div>
      )}
    </div>
  )
}
