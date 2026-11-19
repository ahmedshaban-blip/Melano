import { useCallback, useSyncExternalStore } from 'react'

const MOBILE_QUERY = '(max-width: 640px)'
const TABLET_QUERY = '(max-width: 1100px)'
/* Two cards per row on phones matches how the rest of the storefront grid
   behaves, and stops the useful product from being three screens down. The
   count here MUST stay in step with `.virtual-product-row` in
   editorial-atelier.css: the virtualizer derives `rowCount = ceil(products /
   columnCount)` and re-anchors scroll by `productIndex / columnCount`, so a
   CSS-only change would compose rows of four while the windowing maths still
   sliced them by two. */
const MOBILE_COLUMNS = 2

function subscribeToGridBreakpoints(onChange) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
  const queries = [window.matchMedia(MOBILE_QUERY), window.matchMedia(TABLET_QUERY)]
  queries.forEach((query) => query.addEventListener('change', onChange))
  return () => queries.forEach((query) => query.removeEventListener('change', onChange))
}

function gridColumnSnapshot() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 4
  if (window.matchMedia(MOBILE_QUERY).matches) return MOBILE_COLUMNS
  if (window.matchMedia(TABLET_QUERY).matches) return 2
  return 4
}

export function useResponsiveGridColumns(isListView = false) {
  const gridColumns = useSyncExternalStore(subscribeToGridBreakpoints, gridColumnSnapshot, () => 4)
  return isListView ? 1 : gridColumns
}

export function useElementDocumentOffset(element) {
  const subscribe = useCallback((onChange) => {
    if (!element || typeof window === 'undefined') return () => {}
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onChange)
    observer?.observe(element)
    window.addEventListener('resize', onChange, { passive: true })
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', onChange)
    }
  }, [element])

  const getSnapshot = useCallback(() => {
    if (!element || typeof window === 'undefined') return 0
    return element.getBoundingClientRect().top + window.scrollY
  }, [element])

  return useSyncExternalStore(subscribe, getSnapshot, () => 0)
}
