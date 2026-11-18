export function QuantityStepper({ product, quantity, onQuantityChange, onQuantityAdjust }) {
  return (
    <div className="quantity-stepper">
      <button onClick={() => onQuantityAdjust(-1)} disabled={product.quantity <= 0 || quantity <= 1} aria-label="تقليل الكمية">
        <span className="material-symbols-outlined">remove</span>
      </button>
      <input
        type="number"
        value={quantity}
        onChange={(e) => onQuantityChange(e.target.value)}
        min="1"
        max={product.quantity}
        disabled={product.quantity <= 0}
        aria-label="الكمية المطلوب شراؤها"
      />
      <button
        onClick={() => onQuantityAdjust(1)}
        /* Genuinely disabled when there is no stock at all — there is
           nothing to add and nothing to explain. At the CEILING it stays
           clickable so it can report the limit via the toast, and is only
           marked `aria-disabled`; `quantity-stepper__ceiling` keeps the
           dimmed look. */
        disabled={product.quantity <= 0}
        aria-disabled={product.quantity > 0 && quantity >= product.quantity}
        aria-label="زيادة الكمية"
        className={product.quantity > 0 && quantity >= product.quantity ? 'quantity-stepper__ceiling' : undefined}
      >
        <span className="material-symbols-outlined">add</span>
      </button>
    </div>
  )
}
