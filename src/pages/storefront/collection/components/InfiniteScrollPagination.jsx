import { useEffect, useRef } from 'react'

export function InfiniteScrollPagination({ visibleCount, totalCount, onLoadMore }) {
  const sentinelRef = useRef(null)

  useEffect(() => {
    if (visibleCount >= totalCount) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onLoadMore()
        }
      },
      { threshold: 0.1 }
    )

    const currentSentinel = sentinelRef.current
    if (currentSentinel) {
      observer.observe(currentSentinel)
    }

    return () => {
      if (currentSentinel) {
        observer.unobserve(currentSentinel)
      }
    }
  }, [visibleCount, totalCount, onLoadMore])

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
