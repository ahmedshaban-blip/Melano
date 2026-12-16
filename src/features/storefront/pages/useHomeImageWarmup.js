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
    // Resolves direct origin (unwraps Photon hosts) without enabling wsrv.nl
    // when VITE_IMAGE_PROXY=off, so the cache key matches OptimizedImage.
    const url = optimizeImageUrl(rawUrl) || rawUrl
    const img = new Image()
    img.decoding = 'async'
    const triggerDecode = () => {
      img.decode?.().catch(() => {})
    }
    img.onload = triggerDecode
    img.src = url
    if (img.complete) triggerDecode()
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
