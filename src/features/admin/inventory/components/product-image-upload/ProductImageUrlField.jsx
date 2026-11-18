import { IMAGE_UNREACHABLE_MESSAGE } from '../../services/imageUrlVerification.js'

export function ProductImageUrlField({ externalImageUrl, externalImageChanged, imageCheckStatus }) {
  const urlHint = {
    checking: { text: 'جاري التحقق من إمكانية عرض الصورة…', color: 'var(--color-on-surface-variant)' },
    invalid: { text: IMAGE_UNREACHABLE_MESSAGE, color: '#b3261e' },
  }[imageCheckStatus]

  return (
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
  )
}
