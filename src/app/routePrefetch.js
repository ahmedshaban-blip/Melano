// Route chunk importers for the two storefront entry points that are the most
// common first navigation away from the home page. routes.jsx consumes the same
// functions so the lazy() call and the prefetch hit the same module and the
// browser cache is shared.
export const routeImporters = {
  '/collection': () => import('./routes/storefront/CollectionRoute.jsx'),
  '/offers': () => import('./routes/storefront/OffersRoute.jsx'),
}

const prefetched = new Set()

/**
 * Warms a route chunk without awaiting it. Safe to call repeatedly.
 * @param {string} path
 * @returns {void}
 */
export function prefetchRoute(path) {
  const importer = routeImporters[path]
  if (!importer || prefetched.has(path)) return
  prefetched.add(path)
  importer().catch(() => { prefetched.delete(path) })
}

/**
 * Pointer/focus handlers that prefetch `path` on intent. Returns an empty
 * object for routes without a registered importer so it can always be spread.
 * @param {string} path
 * @returns {object}
 */
export function prefetchOnIntent(path) {
  if (!routeImporters[path]) return {}
  return {
    onPointerEnter: () => prefetchRoute(path),
    onPointerDown: () => prefetchRoute(path),
    onTouchStart: () => prefetchRoute(path),
    onFocus: () => prefetchRoute(path),
  }
}
