export function SearchInsightsMetrics({ insights }) {
  return (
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
  )
}
