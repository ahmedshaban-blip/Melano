import { useMemo, useRef, useState } from 'react'
import { productImageFallbackUrl } from '../utils/productImageFallback.js'
import { DEFAULT_IMAGE_QUALITY, optimizeImageUrl } from '../utils/imageOptimizer.js'
import { buildImageSrcSet } from './imageSrcSet.js'

const FALLBACK_MARKER = 'data-melano-fallback'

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
    () => optimizeImageUrl(rawSrc, { width: optimizationWidth, quality }) || fallbackSrc,
    [fallbackSrc, optimizationWidth, quality, rawSrc],
  )
  const [sourceStage, setSourceStage] = useState('optimized')
  const [isLoaded, setIsLoaded] = useState(false)
  const decodeIdRef = useRef(0)

  const displayedSrc = sourceStage === 'optimized'
    ? optimizedSrc
    : sourceStage === 'raw'
      ? rawSrc
      : fallbackSrc
  const srcSet = useMemo(
    () => sourceStage === 'optimized'
      ? (srcSetProp ?? buildImageSrcSet(rawSrc, widths, quality))
      : undefined,
    [quality, rawSrc, sourceStage, srcSetProp, widths],
  )

  const handleError = (event) => {
    const target = event.currentTarget
    onError?.(event)
    setIsLoaded(false)
    decodeIdRef.current += 1

    if (sourceStage === 'optimized' && optimizedSrc !== rawSrc) {
      setSourceStage('raw')
      return
    }
    if (sourceStage !== 'fallback' && rawSrc !== fallbackSrc) {
      target.setAttribute(FALLBACK_MARKER, 'true')
      setSourceStage('fallback')
    }
  }

  const handleLoad = async (event) => {
    onLoad?.(event)
    const image = event.currentTarget
    const decodeId = ++decodeIdRef.current

    try {
      await image.decode?.()
    } catch {
      // A completed network load is still displayable when decode() rejects.
    }

    if (decodeId === decodeIdRef.current) setIsLoaded(true)
  }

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
