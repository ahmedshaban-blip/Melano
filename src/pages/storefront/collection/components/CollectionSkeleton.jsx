export function CollectionSkeleton({ viewMode }) {
  return (
    <div className={viewMode === 'list' ? 'skeleton-list' : 'skeleton-grid'}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className={`skeleton-card${viewMode === 'list' ? ' skeleton-card--list' : ''}`}>
          <div className="skeleton-card__media skeleton-shimmer" />
          <div className="skeleton-card__body">
            <div className="skeleton-line skeleton-line--brand skeleton-shimmer" />
            <div className="skeleton-line skeleton-line--title skeleton-shimmer" />
            <div className="skeleton-line skeleton-line--price skeleton-shimmer" />
          </div>
          {viewMode === 'list' && (
            <div className="skeleton-card__actions">
              <div className="skeleton-line skeleton-line--btn skeleton-shimmer" />
              <div className="skeleton-line skeleton-line--btn skeleton-shimmer" />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
