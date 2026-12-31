import { useEffect } from 'react'
import { optimizeImageUrl } from '../../../shared/utils/imageOptimizer.js'

function scheduleIdle(callback, timeout, fallbackDelay) {
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(callback, { timeout })
    return () => window.cancelIdleCallback?.(id)
  }
  const id = window.setTimeout(callback, fallbackDelay)
  return () => window.clearTimeout(id)
}

function warmBatch(urls, retained) {
  for (const rawUrl of urls) {
    // Same width as the card's 600w candidate so host-native transforms and the
    // srcset choice share one cache entry; no forced off-DOM decode here.
    const url = optimizeImageUrl(rawUrl, { width: 600 }) || rawUrl
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    retained.push(img)
  }
}

export function useHomeImageWarmup(products, dynamicArrivals, dynamicSaleItems) {
  useEffect(() => {
    if (products.length === 0 || typeof Image === 'undefined') return undefined

    let cancelled = false
    const retained = []
    let cancelSecondBatch = null

    const arrivalUrls = [...new Set(dynamicArrivals.map((p) => p.imageUrl).filter(Boolean))]
    const arrivalSet = new Set(arrivalUrls)
    const saleUrls = [...new Set(
      dynamicSaleItems.map((p) => p.imageUrl).filter((url) => url && !arrivalSet.has(url)),
    )]

    const cancelFirstBatch = scheduleIdle(() => {
      if (cancelled) return
      warmBatch(arrivalUrls, retained)
      if (saleUrls.length === 0) return
      cancelSecondBatch = scheduleIdle(() => {
        if (!cancelled) warmBatch(saleUrls, retained)
      }, 1200, 250)
    }, 800, 150)

    return () => {
      cancelled = true
      cancelFirstBatch()
      cancelSecondBatch?.()
      retained.length = 0
    }
  }, [products, dynamicArrivals, dynamicSaleItems])
}
