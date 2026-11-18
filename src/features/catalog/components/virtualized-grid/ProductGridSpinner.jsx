/**
 * Loading indicator pinned at the loaded / not-yet-loaded row boundary.
 *
 * The batch request itself is driven by the virtual range (useLoadMoreOnRange),
 * not by an IntersectionObserver: a sentinel at the boundary was skipped by fast
 * fling scrolling once the grid spacer reserved the whole catalogue.
 */
export function ProductGridSpinner({ top }) {
  return (
    <div className="load-more-container" style={{ position: 'absolute', top, insetInline: 0 }}>
      <div style={{ padding: 'var(--space-6) 0', display: 'flex', justifyContent: 'center' }}>
        <div
          className="product-card__spinner"
          style={{ width: '2rem', height: '2rem', borderTopColor: 'var(--color-primary)' }}
        />
      </div>
    </div>
  )
}
