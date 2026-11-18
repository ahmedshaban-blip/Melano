import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { productImageFallbackUrl } from '../utils/productImageFallback.js'
import { DEFAULT_IMAGE_QUALITY, optimizeImageUrl } from '../utils/imageOptimizer.js'
import { markProxyHostDown } from '../utils/imageProxyBreaker.js'
import { buildImageSrcSet } from './imageSrcSet.js'

const FALLBACK_MARKER = 'data-melano-fallback'

// How long the wsrv.nl proxy may stay silent before the component gives
// up on it and moves down the chain (`optimized` -> `raw` -> `fallback`).
//
// Why a timer at all: a filtered/blocked proxy host (measured: `wsrv.nl` on an
// Egyptian ISP without VPN) does not answer with an error — it BLACKHOLES the
// connection, so the request hangs. A hung `<img>` fires neither `load` nor
// `error`, so `onError` never runs and the raw-origin fallback never happens:
// the cards stay blank. The watchdog makes a dead proxy a recoverable, bounded
// failure instead of a permanent blank.
//
// Only applies while the PROXY is the active source. With the proxy disabled
// (the default, see imageOptimizer.js) there is no intermediary, so no timer is
// armed and a slow origin is simply allowed to take its time.
//
// Tuned against measurement over the real catalogue through wsrv.nl (150 URLs,
// browser-like concurrency): p90 response 484ms, worst healthy response under
// 1.8s. 3.5s leaves a wide margin for a genuinely slow-but-working proxy while
// keeping the worst-case wait for a dead one short.
const DEFAULT_LOAD_TIMEOUT_MS = 3500

function OptimizedImageContent({
  src,
  alt,
  width,
  height,
  sizes = '(max-width: 767px) 50vw, 25vw',
  srcSet: srcSetProp,
  widths,
  quality = DEFAULT_IMAGE_QUALITY,
  aspectRatio,
  fallbackSrc = productImageFallbackUrl,
  loading = 'lazy',
  fetchPriority,
  loadTimeoutMs = DEFAULT_LOAD_TIMEOUT_MS,
  proxy,
  className,
  containerClassName = '',
  containerStyle,
  onLoad,
  onError,
  ...props
}) {
  const rawSrc = typeof src === 'string' && src.trim() ? src.trim() : fallbackSrc
  const optimizationWidth = Number(width) > 0 ? Number(width) : undefined
  const optimizedSrc = useMemo(
    () => optimizeImageUrl(rawSrc, { width: optimizationWidth, quality, proxy }) || fallbackSrc,
    [fallbackSrc, optimizationWidth, proxy, quality, rawSrc],
  )
  // Origin host of the source, used to record a proxy failure against it so the
  // rest of the page skips wsrv for that host (see imageProxyBreaker.js).
  const originHost = useMemo(() => {
    try {
      return new URL(rawSrc).hostname
    } catch {
      return null
    }
  }, [rawSrc])
  const isProxied = optimizedSrc !== rawSrc
  const [sourceStage, setSourceStage] = useState('optimized')
  const [isLoaded, setIsLoaded] = useState(false)

  const displayedSrc = sourceStage === 'optimized'
    ? optimizedSrc
    : sourceStage === 'raw'
      ? rawSrc
      : fallbackSrc
  const srcSet = useMemo(
    () => sourceStage === 'optimized'
      ? (srcSetProp ?? buildImageSrcSet(rawSrc, widths, quality, proxy))
      : undefined,
    [proxy, quality, rawSrc, sourceStage, srcSetProp, widths],
  )

  // Tracks whether the current source has settled (load/error/fallback), so the
  // watchdog below can tell a hanging request from a finished one.
  const isSettledRef = useRef(false)
  const imageRef = useRef(null)

  // Degrades one step down the chain, shared by `onError` and the watchdog so
  // the two can never disagree about where the component is.
  const degradeSource = useCallback((target) => {
    // Leaving the proxy stage means wsrv could not serve this origin: record it
    // so every other image on the same host goes straight to the origin instead
    // of repeating the failed round trip. Done before the state update (not in
    // the updater) so it stays a plain, idempotent side effect.
    if (sourceStage === 'optimized' && isProxied) {
      markProxyHostDown(originHost)
    }

    setSourceStage((current) => {
      if (current === 'optimized' && isProxied) return 'raw'
      if (current !== 'fallback' && rawSrc !== fallbackSrc) {
        target?.setAttribute(FALLBACK_MARKER, 'true')
        return 'fallback'
      }
      return current
    })
  }, [fallbackSrc, isProxied, originHost, rawSrc, sourceStage])

  const handleError = (event) => {
    const target = event.currentTarget
    onError?.(event)
    setIsLoaded(false)
    degradeSource(target)
  }

  const handleLoad = (event) => {
    onLoad?.(event)
    isSettledRef.current = true
    const image = event.currentTarget

    // Reveal on `load` rather than after `await image.decode()`. Gating the fade
    // on decode() serialised [network → decode → React state → 300ms fade]; on a
    // mid phone that is strictly more time-to-visible than the decode itself
    // costs, with no bandwidth benefit. `decoding="async"` (set below) already
    // keeps decode off the main thread, and the pulse skeleton still covers the
    // frame before the raster paints, so dropping the gate cannot flash a blank
    // box. decode() is still *kicked off* so the browser has a head start.
    image.decode?.().catch(() => {})

    setIsLoaded(true)
  }

  // Watchdog for a dead PROXY only. When the source is served directly (no
  // intermediary) there is nothing to swap away from: a slow origin is just a
  // slow origin, and replacing it with the bundled placeholder after a few
  // seconds would hide a perfectly good image. So the timer is armed only while
  // the current source is the proxy. Each proxy failure re-arms it, walking
  // onward to the raw origin and, if that also fails, the placeholder.
  useEffect(() => {
    if (sourceStage !== 'optimized' || !isProxied || !(loadTimeoutMs > 0)) return undefined

    isSettledRef.current = false
    const timer = setTimeout(() => {
      if (isSettledRef.current) return
      degradeSource(imageRef.current)
    }, loadTimeoutMs)

    return () => clearTimeout(timer)
  }, [degradeSource, isProxied, loadTimeoutMs, sourceStage])

  const resolvedAspectRatio = aspectRatio || (Number(width) > 0 && Number(height) > 0
    ? `${Number(width)} / ${Number(height)}`
    : undefined)

  return (
    <span
      className={`optimized-image${isLoaded ? ' optimized-image--loaded' : ''}${containerClassName ? ` ${containerClassName}` : ''}`}
      style={{ aspectRatio: resolvedAspectRatio, ...containerStyle }}
      aria-busy={!isLoaded}
    >
      <img
        {...props}
        ref={imageRef}
        className={className}
        src={displayedSrc}
        alt={alt}
        width={width}
        height={height}
        srcSet={srcSet}
        sizes={srcSet ? sizes : undefined}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
      />
    </span>
  )
}

export function OptimizedImage(props) {
  const resetKey = `${String(props.src ?? '')}|${String(props.fallbackSrc ?? '')}|${String(props.width ?? '')}|${String(props.quality ?? '')}`
  return <OptimizedImageContent key={resetKey} {...props} />
}
