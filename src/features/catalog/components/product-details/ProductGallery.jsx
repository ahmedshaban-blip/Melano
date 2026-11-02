import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'

export function ProductGallery({ product, images, activeImageIndex, onActiveImageChange }) {
  return (
    <div className="product-gallery">
      {images.length > 1 && (
        <div className="product-thumbnails">
          {images.map((imgUrl, idx) => (
            <button
              key={idx}
              className={activeImageIndex === idx ? 'active' : ''}
              onClick={() => onActiveImageChange(idx)}
              onMouseEnter={() => onActiveImageChange(idx)}
            >
              <OptimizedImage src={imgUrl} alt={`${product.title} - لقطة ${idx + 1}`} width="96" height="120" widths={[96, 192]} sizes="96px" />
            </button>
          ))}
        </div>
      )}

      <div className="product-main-image product-image-zoom">
        {product.tags?.[0] && (
          <span className="badge-spotlight">{product.tags[0]}</span>
        )}
        <OptimizedImage src={images[activeImageIndex]} alt={product.title} width="800" height="1000" widths={[480, 768, 1000, 1200]} loading="eager" fetchPriority="high" sizes="(max-width: 767px) 92vw, 600px" />
      </div>
    </div>
  )
}
