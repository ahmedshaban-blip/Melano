export function SearchInsightsTableSkeleton() {
  return (
    <div className="search-insights-table-skeleton" aria-hidden="true">
      {Array.from({ length: 8 }, (_, index) => <span className="skeleton-shimmer" key={index} aria-hidden="true" />)}
    </div>
  )
}
