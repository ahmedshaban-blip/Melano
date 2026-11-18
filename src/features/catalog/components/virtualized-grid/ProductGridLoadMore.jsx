import { InfiniteScrollPagination } from '../InfiniteScrollPagination.jsx'

/**
 * Anchors the load-more sentinel at the loaded / not-yet-loaded row boundary.
 *
 * The grid spacer now reserves the whole catalogue height, so a sentinel placed
 * after the container would only fire at the true document end. Anchored at the
 * boundary it still asks for the next batch exactly when the shopper reaches the
 * loaded rows, while the container height – and therefore the sticky filters
 * sidebar – stays fixed instead of jumping on every batch.
 */
export function ProductGridLoadMore({ top, visibleCount, totalCount, onLoadMore }) {
  if (visibleCount >= totalCount) return null
  return (
    <div style={{ position: 'absolute', top, insetInline: 0, zIndex: 1 }}>
      <InfiniteScrollPagination
        visibleCount={visibleCount}
        totalCount={totalCount}
        onLoadMore={onLoadMore}
      />
    </div>
  )
}
