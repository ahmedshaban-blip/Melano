import { buildImageSrcSet } from '../imageSrcSet.js'

// Origin host of the source, used to record a proxy failure against it so the
// rest of the page skips wsrv for that host (see imageProxyBreaker.js).
export function computeOriginHost(rawSrc) {
  try {
    return new URL(rawSrc).hostname
  } catch {
    return null
  }
}

export function resolveDisplayedSrc(sourceStage, optimizedSrc, rawSrc, fallbackSrc) {
  if (sourceStage === 'optimized') return optimizedSrc
  if (sourceStage === 'raw') return rawSrc
  return fallbackSrc
}

// Only the optimized stage has resizable variants; once we fall back to the raw
// origin or the placeholder, `srcset` must be dropped.
export function resolveSrcSet(sourceStage, srcSetProp, rawSrc, widths, quality, proxy) {
  return sourceStage === 'optimized'
    ? (srcSetProp ?? buildImageSrcSet(rawSrc, widths, quality, proxy))
    : undefined
}

export function resolveAspectRatio(aspectRatio, width, height) {
  return aspectRatio || (Number(width) > 0 && Number(height) > 0
    ? `${Number(width)} / ${Number(height)}`
    : undefined)
}
