export function PriceRangeFilter({ maxPrice, maxLimit, onPriceChange }) {
  return (
    <section className="collection-filter-group">
      <h2>نطاق السعر</h2>
      <input
        className="collection-price-range"
        type="range"
        min="0"
        max={maxLimit}
        step="10"
        value={maxPrice}
        onChange={(e) => onPriceChange(Number(e.target.value))}
        aria-label="نطاق السعر"
      />
      <div className="collection-price-labels">
        <span>٠ ج.م</span>
        <span>{maxPrice} ج.م</span>
      </div>
    </section>
  )
}
