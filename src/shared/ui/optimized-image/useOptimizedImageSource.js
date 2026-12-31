import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { IMAGE_PROXY_ORIGIN } from '../../utils/imageOptimizer.constants.js'
import { markProxyHostDown } from '../../utils/imageProxyBreaker.js'
import { computeOriginHost, resolveSrcSet } from './imageSourceChain.js'
import { useDeadProxyWatchdog } from './useDeadProxyWatchdog.js'
import { FALLBACK_MARKER } from './constants.js'

// Owns the optimized -> raw -> fallback source chain, the settle/load state, and
// the dead-proxy watchdog. See OptimizedImage.jsx and constants.js for the why.
export function useOptimizedImageSource({ rawSrc, optimizedSrc, fallbackSrc, loadTimeoutMs, quality, proxy, widths, srcSetProp, onLoad, onError }) {
  const originHost = useMemo(() => computeOriginHost(rawSrc), [rawSrc])
  /* "Optimized" covers both strategies (wsrv proxy and host-native resize), but
     only a wsrv URL failure means the proxy is down — an origin-native URL that
     fails says nothing about wsrv, so it must not trip the breaker. */
  const isWsrvProxied = Boolean(optimizedSrc?.startsWith(IMAGE_PROXY_ORIGIN))
  const isOptimizedTransformed = Boolean(optimizedSrc) && optimizedSrc !== rawSrc
  const [sourceStage, setSourceStage] = useState('optimized')
  const [isLoaded, setIsLoaded] = useState(false)
  const isSettledRef = useRef(false)
  const imageRef = useRef(null)

  const srcSet = useMemo(
    () => resolveSrcSet(sourceStage, srcSetProp, rawSrc, widths, quality, proxy),
    [proxy, quality, rawSrc, sourceStage, srcSetProp, widths],
  )

  // Skip the post-paint fade state flip when the image is already cached/decoded
  // (e.g. warmed by useHomeImageWarmup) so scrolling grids don't trigger extra repaints.
  useLayoutEffect(() => {
    const img = imageRef.current
    if (img && img.complete && img.naturalWidth > 0) {
      isSettledRef.current = true
      setIsLoaded(true)
    }
  }, [rawSrc, sourceStage])

  const degradeSource = useCallback((target) => {
    if (sourceStage === 'optimized' && isWsrvProxied) {
      markProxyHostDown(originHost)
    }

    setSourceStage((current) => {
      if (current === 'optimized' && isOptimizedTransformed) return 'raw'
      if (current !== 'fallback' && rawSrc !== fallbackSrc) {
        target?.setAttribute(FALLBACK_MARKER, 'true')
        return 'fallback'
      }
      return current
    })
  }, [fallbackSrc, isOptimizedTransformed, isWsrvProxied, originHost, rawSrc, sourceStage])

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
    image.decode?.().catch(() => {})
    setIsLoaded(true)
  }

  useDeadProxyWatchdog({
    isActive: sourceStage === 'optimized' && isOptimizedTransformed,
    isSettledRef,
    imageRef,
    degradeSource,
    loadTimeoutMs,
  })

  return { imageRef, isLoaded, srcSet, sourceStage, handleError, handleLoad }
}
