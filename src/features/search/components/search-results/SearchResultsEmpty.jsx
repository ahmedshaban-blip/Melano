export function SearchResultsEmpty({
  query,
  hasNoCatalogMatches,
  onClearFilters,
  onOpenAvailabilityRequest,
}) {
  return (
    <div className="search-results-empty">
      <span className="material-symbols-outlined" aria-hidden="true">search_off</span>
      <h2>لا توجد نتائج مطابقة لـ « {query} »</h2>
      <p>جرّبي كلمة أقصر أو امسحي بعض الفلاتر، وسنسجل هذا البحث لتحسين تشكيلتنا.</p>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="button button--secondary" type="button" onClick={onClearFilters}>مسح الفلاتر</button>
        {hasNoCatalogMatches ? <button className="button button--primary" type="button" onClick={onOpenAvailabilityRequest}>أبلغني عند توفره</button> : null}
      </div>
    </div>
  )
}
