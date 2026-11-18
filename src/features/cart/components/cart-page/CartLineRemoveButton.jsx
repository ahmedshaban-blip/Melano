export function CartLineRemoveButton({ productTitle, onRemove }) {
  return (
    <button
      type="button"
      className="shopping-cart-line__remove"
      onClick={onRemove}
      aria-label={`حذف ${productTitle} من السلة`}
      title="حذف المنتج"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  )
}
