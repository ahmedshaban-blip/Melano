import { productImageUrlFallback } from '../../services/productService.js'

const FALLBACK_MARKER = 'data-melano-fallback'

export function OptimizedImage({
  src,
  alt,
  width,
  height,
  sizes = '(max-width: 767px) 50vw, 25vw',
  loading = 'lazy',
  fetchPriority,
  className,
  ...props
}) {
  const handleError = (event) => {
    const target = event.currentTarget
    if (target.getAttribute(FALLBACK_MARKER) === 'true') return
    target.setAttribute(FALLBACK_MARKER, 'true')
    const fallback = productImageUrlFallback()
    if (target.src?.endsWith(fallback)) return
    target.src = fallback
  }

  return (
    <img
      {...props}
      className={className}
      src={src || productImageUrlFallback()}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      onError={handleError}
    />
  )
}
