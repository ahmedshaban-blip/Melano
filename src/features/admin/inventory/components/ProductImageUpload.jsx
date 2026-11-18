import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'
import { IMAGE_UNREACHABLE_MESSAGE } from '../services/imageUrlVerification.js'

export function ProductImageUpload({
  imagePreviewUrl,
  imageFileSelected,
  externalImageUrl,
  externalImageChanged,
  uploadedImageFile,
  imageCheckStatus = 'idle',
}) {
  const urlHint = {
    checking: { text: 'جاري التحقق من إمكانية عرض الصورة…', color: 'var(--color-on-surface-variant)' },
    invalid: { text: IMAGE_UNREACHABLE_MESSAGE, color: '#b3261e' },
  }[imageCheckStatus]

  return (
    <section className="form-section-card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>image</span>
        <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>صور المنتج</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <label className="luxury-media-upload-area" htmlFor="product-image-file" style={{ cursor: 'pointer' }}>
          <OptimizedImage
            className="upload-overlay-img"
            src={imagePreviewUrl}
            alt="معاينة صورة المنتج"
            width="400"
            height="500"
            widths={[240, 400, 600, 800]}
            sizes="(max-width: 767px) 90vw, 360px"
            containerClassName="upload-overlay-frame"
          />
          <div className="upload-content">
            <span className="material-symbols-outlined upload-icon">cloud_upload</span>
            <p>اسحب وأفلت الصور هنا</p>
            <p className="sub-p">PNG, JPG حتى 10 ميجابايت</p>
            <span className="action-btn" style={{ marginTop: '16px', backgroundColor: '#ffffff', border: '1px solid var(--color-outline-variant)' }}>
              اختيار ملف
            </span>
          </div>
        </label>
        <input
          id="product-image-file"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={imageFileSelected}
          style={{ display: 'none' }}
        />

        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label className="font-label-md text-on-surface-variant">رابط صورة من الإنترنت</label>
          <input
            className="form-input"
            placeholder="https://example.com/product.jpg"
            type="url"
            value={externalImageUrl}
            onChange={externalImageChanged}
          />
          {urlHint ? (
            <p
              role={imageCheckStatus === 'invalid' ? 'alert' : 'status'}
              style={{ margin: 0, fontSize: '0.875rem', color: urlHint.color }}
            >
              {urlHint.text}
            </p>
          ) : null}
        </div>

        {uploadedImageFile ? (
          <p className="text-on-surface-variant font-body-md" style={{ margin: 0 }}>
            الملف المختار: {uploadedImageFile.name}
          </p>
        ) : null}

        <div className="thumbnails-grid">
          <div className="thumbnail-slot">
            <span className="material-symbols-outlined">add</span>
          </div>
          <div className="thumbnail-slot">
            <span className="material-symbols-outlined">add</span>
          </div>
          <div className="thumbnail-slot">
            <span className="material-symbols-outlined">add</span>
          </div>
        </div>
      </div>
    </section>
  )
}
