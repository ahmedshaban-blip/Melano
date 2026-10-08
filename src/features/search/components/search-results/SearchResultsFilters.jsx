export function SearchResultsFilters({
  allCategories,
  allBrands,
  categories,
  brands,
  availability,
  maxPrice,
  priceLimit,
  onClearFilters,
  onToggleFilterValue,
  onAvailabilityChange,
  onMaxPriceChange,
}) {
  return (
    <aside className="search-results-filters" aria-label="تصفية نتائج البحث">
      <div className="search-results-filter-heading">
        <h2>تصفية النتائج</h2>
        <button type="button" onClick={onClearFilters}>مسح الكل</button>
      </div>
      <fieldset>
        <legend>الفئة</legend>
        {allCategories.map((category) => (
          <label key={category} className="collection-filter-option">
            <input type="checkbox" checked={categories.includes(category)} onChange={() => onToggleFilterValue('category', categories, category)} />
            <span>{category}</span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>العلامة التجارية</legend>
        {allBrands.map((brand) => (
          <label key={brand} className="collection-filter-option">
            <input type="checkbox" checked={brands.includes(brand)} onChange={() => onToggleFilterValue('brand', brands, brand)} />
            <span>{brand}</span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>التوفر</legend>
        <label className="collection-filter-option"><input type="radio" name="availability" checked={availability === 'all'} onChange={() => onAvailabilityChange('')} /><span>الكل</span></label>
        <label className="collection-filter-option"><input type="radio" name="availability" checked={availability === 'in-stock'} onChange={() => onAvailabilityChange('in-stock')} /><span>متوفر الآن</span></label>
        <label className="collection-filter-option"><input type="radio" name="availability" checked={availability === 'out-of-stock'} onChange={() => onAvailabilityChange('out-of-stock')} /><span>نفد مؤقتاً</span></label>
      </fieldset>
      {priceLimit > 0 ? (
        <fieldset>
          <legend>حتى {maxPrice || priceLimit} ج.م</legend>
          <input className="collection-price-range" type="range" min="0" max={priceLimit} step="10" value={maxPrice || priceLimit} onChange={(event) => onMaxPriceChange(event.target.value)} />
        </fieldset>
      ) : null}
    </aside>
  )
}
