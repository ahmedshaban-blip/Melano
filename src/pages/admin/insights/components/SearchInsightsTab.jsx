function formatSearchDate(date) {
  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date))
}

export function SearchInsightsTab({
  insights,
  isLoading,
  errorMessage,
  period,
  setPeriod,
  queryFilter,
  setQueryFilter,
  statusFilter,
  setStatusFilter,
  sortBy,
  setSortBy,
  filteredQueries,
}) {
  return (
    <>
      <section className="search-insights-metrics" aria-label="ملخص البحث">
        <article>
          <div className="search-insights-metric-header">
            <span>عمليات البحث</span>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)', fontSize: '1.25rem' }} aria-hidden="true">search</span>
          </div>
          <strong>{insights.metrics.searches}</strong>
        </article>
        <article>
          <div className="search-insights-metric-header">
            <span>بلا نتائج</span>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-error)', fontSize: '1.25rem' }} aria-hidden="true">warning</span>
          </div>
          <strong>{insights.metrics.zeroResults}</strong>
        </article>
        <article>
          <div className="search-insights-metric-header">
            <span>نقرات النتائج</span>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-secondary)', fontSize: '1.25rem' }} aria-hidden="true">ads_click</span>
          </div>
          <strong>{insights.metrics.resultClicks}</strong>
        </article>
        <article>
          <div className="search-insights-metric-header">
            <span>إضافة للسلة</span>
            <span className="material-symbols-outlined" style={{ color: 'var(--admin-color-tertiary)', fontSize: '1.25rem' }} aria-hidden="true">shopping_bag</span>
          </div>
          <strong>{insights.metrics.cartAdditions}</strong>
        </article>
      </section>

      <section className="table-controls-wrapper search-insights-table">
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
        {isLoading ? <p className="search-insights-state">جاري تحميل بيانات البحث...</p> : null}
        {errorMessage ? <p className="search-insights-state search-insights-state--error">{errorMessage}</p> : null}
        {!isLoading && !errorMessage ? (
          <div className="table-responsive">
            <table className="admin-data-table">
              <thead><tr><th>الاستعلام</th><th>مرات البحث</th><th>بلا نتائج</th><th>نقرات</th><th>إضافة للسلة</th><th>آخر بحث</th></tr></thead>
              <tbody>
                {filteredQueries.map((insight) => (
                  <tr key={insight.query}>
                    <td><strong className="search-insights-query">{insight.query}</strong></td>
                    <td>{insight.searchCount}</td>
                    <td>
                      {insight.zeroResultsCount > 0 ? (
                        <span className="search-insights-zero">
                          <span className="material-symbols-outlined" style={{ fontSize: '0.85rem' }} aria-hidden="true">error</span>
                          {insight.zeroResultsCount}
                        </span>
                      ) : (
                        <span>0</span>
                      )}
                    </td>
                    <td>{insight.resultClicks}</td>
                    <td>{insight.cartAdditions}</td>
                    <td>{formatSearchDate(insight.lastSearchedAt)}</td>
                  </tr>
                ))}
                {filteredQueries.length === 0 ? <tr><td colSpan="6" className="search-insights-empty">لا توجد استعلامات مطابقة للفلاتر المحددة.</td></tr> : null}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </>
  )
}
