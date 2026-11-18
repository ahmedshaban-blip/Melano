export function SearchResultsSkeleton() {
  return (
    <div className="search-results-grid search-results-skeleton" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <div className="skeleton-card" key={index} aria-hidden="true">
          <div className="skeleton-card__media skeleton-shimmer" />
          <div className="skeleton-card__body">
            <div className="skeleton-line skeleton-line--brand skeleton-shimmer" />
            <div className="skeleton-line skeleton-line--title skeleton-shimmer" />
            <div className="skeleton-line skeleton-line--price skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  )
}
