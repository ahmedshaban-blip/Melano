import { OptimizedImage } from '../../../../../shared/ui/OptimizedImage.jsx'

export function ProductThumbCell({ src, alt }) {
  return (
    <td data-label="صورة المنتج" style={{ padding: '12px 24px' }}>
      <div style={{ width: '42px', height: '50px', backgroundColor: 'var(--color-surface-container)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        <OptimizedImage src={src} alt={alt} width="42" height="50" widths={[42, 84]} sizes="42px" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    </td>
  )
}
