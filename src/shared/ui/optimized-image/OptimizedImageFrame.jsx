export function OptimizedImageFrame({
  props,
  imageRef,
  className,
  displayedSrc,
  alt,
  width,
  height,
  srcSet,
  sizes,
  loading,
  fetchPriority,
  onLoad,
  onError,
  isLoaded,
  resolvedAspectRatio,
  containerClassName,
  containerStyle,
}) {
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
        onLoad={onLoad}
        onError={onError}
      />
    </span>
  )
}
