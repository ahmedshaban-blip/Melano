import { useMemo } from 'react'
import { productImageFallbackUrl } from '../utils/productImageFallback.js'
import { DEFAULT_IMAGE_QUALITY, optimizeImageUrl } from '../utils/imageOptimizer.js'
import { resolveAspectRatio, resolveDisplayedSrc } from './optimized-image/imageSourceChain.js'
import { OptimizedImageFrame } from './optimized-image/OptimizedImageFrame.jsx'
import { useOptimizedImageSource } from './optimized-image/useOptimizedImageSource.js'
import { DEFAULT_LOAD_TIMEOUT_MS } from './optimized-image/constants.js'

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
  const isProxied = optimizedSrc !== rawSrc

  const { imageRef, isLoaded, srcSet, sourceStage, handleError, handleLoad } = useOptimizedImageSource({
    rawSrc,
    fallbackSrc,
    isProxied,
    loadTimeoutMs,
    quality,
    proxy,
    widths,
    srcSetProp,
    onLoad,
    onError,
  })

  return (
    <OptimizedImageFrame
      props={props}
      imageRef={imageRef}
      className={className}
      displayedSrc={resolveDisplayedSrc(sourceStage, optimizedSrc, rawSrc, fallbackSrc)}
      alt={alt}
      width={width}
      height={height}
      srcSet={srcSet}
      sizes={sizes}
      loading={loading}
      fetchPriority={fetchPriority}
      onLoad={handleLoad}
      onError={handleError}
      isLoaded={isLoaded}
      resolvedAspectRatio={resolveAspectRatio(aspectRatio, width, height)}
      containerClassName={containerClassName}
      containerStyle={containerStyle}
    />
  )
}

export function OptimizedImage(props) {
  const resetKey = `${String(props.src ?? '')}|${String(props.fallbackSrc ?? '')}|${String(props.width ?? '')}|${String(props.quality ?? '')}`
  return <OptimizedImageContent key={resetKey} {...props} />
}
