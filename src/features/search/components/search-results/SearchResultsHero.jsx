export function SearchResultsHero({
  query,
  inputValue,
  popularTags,
  onInputChange,
  onSearchSubmit,
  onTagClick,
}) {
  return (
    <header className="search-results-hero">
      <p className="eyebrow-label">اكتشفي تشكيلتنا</p>
      <h1>{query ? <>نتائج البحث عن <span>« {query} »</span></> : 'ابحثي عن منتجك'}</h1>
      <p>{query ? 'تُرتب النتائج حسب صلة المطابقة، مع إظهار المنتجات المتاحة أولاً.' : 'اكتبي اسم منتج أو علامة تجارية أو فئة للبحث.'}</p>
      
      <form className="storefront-search-form" onSubmit={onSearchSubmit}>
        <div className="storefront-search-bar">
          <input
            className="storefront-search-input"
            type="search"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="ابحثي عن مستحضرات تجميل، عناية بالبشرة..."
            required
          />
          <button className="storefront-search-btn" type="submit">
            <span className="material-symbols-outlined" aria-hidden="true">search</span>
            بحث
          </button>
        </div>
      </form>

      <div className="quick-search-tags-container">
        <span className="quick-search-title">عمليات بحث شائعة:</span>
        <div className="quick-search-tags">
          {popularTags.map((tag) => (
            <button
              key={tag}
              className="quick-tag"
              type="button"
              onClick={() => onTagClick(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
