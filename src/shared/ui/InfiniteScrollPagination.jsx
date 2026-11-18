import { startTransition, useCallback, useEffect, useRef } from 'react'

/**
 * IntersectionObserver-driven "load more" sentinel shared by storefront and
 * admin lists. It renders a spinner while the sentinel is in view and asks the
 * caller to advance one batch at a time; it never owns the page state itself.
 */
export function InfiniteScrollPagination({ visibleCount, totalCount, onLoadMore }) {
  const sentinelRef = useRef(null)
  const onLoadMoreRef = useRef(onLoadMore)
  const loadedForRef = useRef(null)

  // Keep the latest handler reachable without putting its identity in the
  // observer effect's dependencies: callers pass inline arrows, and a new
  // dependency value used to rebuild the observer on every unrelated render.
  useEffect(() => {
    onLoadMoreRef.current = onLoadMore
  }, [onLoadMore])

  const handleIntersection = useCallback((entries) => {
    if (!entries[0]?.isIntersecting) {
      // Re-arm once the sentinel has left the viewport: new rows always push it
      // out of view, and a filter reset that returns visibleCount to a value we
      // already loaded for must not leave pagination permanently armed-off.
      loadedForRef.current = null
      return
    }
    // One intersection must advance the page exactly once; the observer keeps
    // reporting while the sentinel stays in view, and re-arming only happens
    // when visibleCount actually moved.
    if (loadedForRef.current === visibleCount) return
    loadedForRef.current = visibleCount
    // Belt-and-braces: React Router already treats navigations as transitions,
    // so the page-index update is low priority regardless. This only makes the
    // intent explicit for non-router callers and must not change behaviour.
    startTransition(() => {
      onLoadMoreRef.current()
    })
  }, [visibleCount])

  useEffect(() => {
    if (visibleCount >= totalCount) return undefined

    const sentinel = sentinelRef.current
    if (!sentinel || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(handleIntersection, { threshold: 0.1 })
    observer.observe(sentinel)

    return () => observer.disconnect()
  }, [visibleCount, totalCount, handleIntersection])

  if (totalCount <= 0) return null

  return (
    <div className="load-more-container">
      {visibleCount < totalCount && (
        <div
          ref={sentinelRef}
          style={{
            padding: 'var(--space-6) 0',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%'
          }}
        >
          <div className="product-card__spinner" style={{ width: '2rem', height: '2rem', borderTopColor: 'var(--color-primary)' }} />
        </div>
      )}
    </div>
  )
}
