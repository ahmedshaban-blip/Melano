/* Lazy route loader. Non-home routes pull the route-only CSS chunk in parallel
   with their page chunk; the home route keeps only the eager storefront core. */
export const lazyRoute = (importPage, preloadRouteStyles = true) => async () => {
  const [page] = await Promise.all([
    importPage(),
    preloadRouteStyles ? import('../styles/storefront-extra.css') : Promise.resolve(),
  ])
  return { Component: page.default }
}
