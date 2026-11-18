import { useEffect } from 'react'

export function useHomeImageWarmup(products, dynamicArrivals, dynamicSaleItems) {
  /* Warm the grid photos the moment the product rows arrive, not when the
   * deferred sections mount.
   *
   * Why: entering "وصل حديثاً" / "عروض الموسم" with the photos still on the
   * network was the homepage's one remaining source of dropped frames
   * (perf-lab/arrivals-sale-jank.mjs: 17 frames >33ms cold vs 1 once fetched,
   * consistent across every rep). The photos come from slow third-party hosts
   * (measured: gaiimnistanbul.com 819ms, medimixegypt.com 433ms), so starting
   * the download after the entrance settles (1500ms + idle) still left them
   * arriving mid-scroll. Kicking it off as soon as `products` lands gives the
   * slowest host its full round trip before the user can reach the grid.
   *
   * The first row is also loaded eagerly by the grids themselves; this covers
   * the rest. Decode is left to the browser (the img is `decoding="async"`);
   * only the bytes are warmed here. */
  useEffect(() => {
    if (products.length === 0 || typeof Image === 'undefined') return undefined

    let cancelled = false
    let idleId = null
    let timeoutId = null

    const warm = () => {
      if (cancelled) return
      const urls = [
        ...dynamicArrivals.map((p) => p.imageUrl),
        ...dynamicSaleItems.map((p) => p.imageUrl),
      ].filter(Boolean)
      for (const url of new Set(urls)) {
        const img = new Image()
        img.decoding = 'async'
        img.src = url
      }
    }

    // Next idle turn, so the prefetch never lands inside the render/commit that
    // just produced `products` — but no longer gated on the section mount.
    // Both handles are kept so the cleanup always cancels whichever was armed;
    // a leaked idle/timeout callback would fire against a later test's DOM.
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(warm, { timeout: 800 })
    } else {
      timeoutId = window.setTimeout(warm, 150)
    }

    return () => {
      cancelled = true
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId)
      } else if (timeoutId !== null) {
        window.clearTimeout(timeoutId)
      }
    }
  }, [products, dynamicArrivals, dynamicSaleItems])
}
