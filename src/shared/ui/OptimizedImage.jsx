import { useMemo } from 'react'
import { productImageFallbackUrl } from '../utils/productImageFallback.js'
import { buildImageSrcSet } from './imageSrcSet.js'

const FALLBACK_MARKER = 'data-melano-fallback'

export function OptimizedImage({
  src,
  alt,
  width,
  height,
  sizes = '(max-width: 767px) 50vw, 25vw',
  srcSet: srcSetProp,
  loading = 'lazy',
  fetchPriority,
  className,
  ...props
}) {
  const resolvedSrc = src || productImageFallbackUrl
  // Only Supabase Storage and Shopify URLs yield a srcSet; the bundled fallback
  // and the current third-party catalog hosts resolve to `undefined` on purpose.
  const srcSet = useMemo(
    () => srcSetProp ?? buildImageSrcSet(resolvedSrc),
    [srcSetProp, resolvedSrc],
  )

  const handleError = (event) => {
    const target = event.currentTarget
    if (target.getAttribute(FALLBACK_MARKER) === 'true') return
    target.setAttribute(FALLBACK_MARKER, 'true')
    const fallback = productImageFallbackUrl
    if (target.src?.endsWith(fallback)) return
    target.src = fallback
  }

  return (
    <img
      {...props}
      className={className}
      src={resolvedSrc}
      alt={alt}
      width={width}
      height={height}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      onError={handleError}
    />
  )
}
