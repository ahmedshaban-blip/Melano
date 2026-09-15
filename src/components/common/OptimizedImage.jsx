import { useState } from 'react'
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
  const [imageSrc, setImageSrc] = useState(src || productImageUrlFallback())

  const handleError = (event) => {
    if (event.currentTarget.getAttribute(FALLBACK_MARKER) === 'true') return
    event.currentTarget.setAttribute(FALLBACK_MARKER, 'true')
    setImageSrc(productImageUrlFallback())
  }

  return (
    <img
      {...props}
      className={className}
      src={imageSrc}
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
