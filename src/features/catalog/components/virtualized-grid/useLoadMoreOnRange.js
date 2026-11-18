import { useEffect, useRef } from 'react'

/**
 * Requests the next batch when the visible range reaches the loaded rows.
 *
 * An IntersectionObserver sentinel cannot drive this list: the grid spacer
 * reserves the whole catalogue, so fast fling scrolling jumps straight past the
 * sentinel and it never fires again (a skeleton desert). Watching the virtual
 * range instead loads exactly once per loaded batch, however the shopper got
 * there.
 */
export function useLoadMoreOnRange({
  lastVisibleIndex,
  loadedRowCount,
  loadedCount,
  totalCount,
  onLoadMore,
}) {
  const requestedForRef = useRef(-1)

  useEffect(() => {
    if (!onLoadMore || loadedCount >= totalCount) return
    if (lastVisibleIndex < loadedRowCount - 1) return
    if (requestedForRef.current === loadedCount) return
    requestedForRef.current = loadedCount
    onLoadMore()
  }, [lastVisibleIndex, loadedRowCount, loadedCount, totalCount, onLoadMore])
}
