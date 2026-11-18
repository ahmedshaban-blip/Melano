import { useCallback, useMemo, useRef, useState } from 'react'
import { markProxyHostDown } from '../../utils/imageProxyBreaker.js'
import { computeOriginHost, resolveSrcSet } from './imageSourceChain.js'
import { useDeadProxyWatchdog } from './useDeadProxyWatchdog.js'
import { FALLBACK_MARKER } from './constants.js'

// Owns the optimized -> raw -> fallback source chain, the settle/load state, and
// the dead-proxy watchdog. See OptimizedImage.jsx and constants.js for the why.
export function useOptimizedImageSource({ rawSrc, fallbackSrc, isProxied, loadTimeoutMs, quality, proxy, widths, srcSetProp, onLoad, onError }) {
  const originHost = useMemo(() => computeOriginHost(rawSrc), [rawSrc])
  const [sourceStage, setSourceStage] = useState('optimized')
  const [isLoaded, setIsLoaded] = useState(false)
  const isSettledRef = useRef(false)
  const imageRef = useRef(null)

  const srcSet = useMemo(
    () => resolveSrcSet(sourceStage, srcSetProp, rawSrc, widths, quality, proxy),
    [proxy, quality, rawSrc, sourceStage, srcSetProp, widths],
  )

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
    // costs, with no bandwidth benefit. `decoding="async"` keeps decode off the
    // main thread and the pulse skeleton still covers the frame before the raster
    // paints, so dropping the gate cannot flash a blank box. decode() is still
    // *kicked off* so the browser has a head start.
    image.decode?.().catch(() => {})

    setIsLoaded(true)
  }

  useDeadProxyWatchdog({
    isActive: sourceStage === 'optimized' && isProxied,
    isSettledRef,
    imageRef,
    degradeSource,
    loadTimeoutMs,
  })

  return { imageRef, isLoaded, srcSet, sourceStage, handleError, handleLoad }
}
