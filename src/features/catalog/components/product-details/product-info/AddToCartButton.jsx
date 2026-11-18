export function AddToCartButton({ addToCartUnavailable, isAdding, showConfirmed, onClick }) {
  return (
    <button
      className={`add-to-cart-btn${showConfirmed ? ' add-to-cart-btn--confirmed' : ''}`}
      onClick={onClick}
      disabled={addToCartUnavailable || isAdding}
      aria-live="polite"
    >
      {addToCartUnavailable ? (
        'نفد من المخزون'
      ) : isAdding ? (
        <>
          <span className="btn-spinner" aria-hidden="true" />
          جاري الإضافة...
        </>
      ) : showConfirmed ? (
        <>
          <span className="material-symbols-outlined" aria-hidden="true">check</span>
          تمت الإضافة إلى السلة
        </>
      ) : (
        <>
          أضف إلى السلة
          <span className="material-symbols-outlined mirror-rtl">arrow_forward</span>
        </>
      )}
    </button>
  )
}
