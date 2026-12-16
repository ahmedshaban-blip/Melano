import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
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
