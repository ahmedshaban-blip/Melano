export function SearchInsightsFiltersBar({
  queryFilter,
  setQueryFilter,
  period,
  setPeriod,
  statusFilter,
  setStatusFilter,
  sortBy,
  setSortBy,
}) {
  return (
    <div className="controls-bar">
      <div>
        <h3>الاستعلامات المسجلة</h3>
        <p>مرتبة أولاً حسب عمليات البحث بلا نتائج، ثم حسب الأكثر استخداماً.</p>
      </div>
      <div className="search-insights-filters">
        <label className="search-insights-filter search-insights-filter--query">
          <span className="material-symbols-outlined" aria-hidden="true">search</span>
          <input value={queryFilter} onChange={(event) => setQueryFilter(event.target.value)} placeholder="ابحثي في الاستعلامات" type="search" />
        </label>
        <label className="search-insights-filter">
          <span>الفترة</span>
          <select value={period} onChange={(event) => setPeriod(event.target.value)}>
            <option value="today">اليوم</option>
            <option value="7-days">آخر 7 أيام</option>
            <option value="30-days">آخر 30 يوماً</option>
            <option value="all">جميع الأوقات</option>
          </select>
        </label>
        <label className="search-insights-filter">
          <span>الحالة</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">الكل</option>
            <option value="zero-results">بلا نتائج</option>
            <option value="engaged">بها تفاعل</option>
          </select>
        </label>
        <label className="search-insights-filter">
          <span>الترتيب</span>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            <option value="zero-results">الأولوية: بلا نتائج</option>
            <option value="most-searched">الأكثر بحثاً</option>
            <option value="newest">الأحدث</option>
          </select>
        </label>
      </div>
    </div>
  )
}
