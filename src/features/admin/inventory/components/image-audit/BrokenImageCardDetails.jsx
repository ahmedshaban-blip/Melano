import { OptimizedImage } from '../../../../../shared/ui/OptimizedImage.jsx'
import { productImageUrlFallback } from '../../../../catalog/index.js'
import { IMAGE_UNREACHABLE_MESSAGE } from '../../services/imageUrlVerification.js'

export function BrokenImageCardDetails({ finding, stateCopy }) {
  return (
    <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
      <div style={{ width: '160px', flexShrink: 0 }}>
        <OptimizedImage
          src={finding.url || productImageUrlFallback()}
          alt={finding.title}
          width="160"
          height="200"
          widths={[160, 320]}
          sizes="160px"
          containerClassName="product-image-card-frame"
        />
      </div>

      <div style={{ flex: '1 1 260px', minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{finding.title}</h3>
        <div>
          <p className="font-label-md text-on-surface-variant" style={{ margin: '0 0 4px' }}>رابط الصورة الحالي</p>
          <a
            href={finding.url}
            target="_blank"
            rel="noreferrer noopener"
            style={{ wordBreak: 'break-all', fontSize: '0.85rem', color: 'var(--color-primary)' }}
          >
            {finding.url}
          </a>
        </div>
        <p style={{ margin: 0, color: stateCopy.color, fontSize: '0.9rem' }}>
          {finding.state === 'broken'
            ? IMAGE_UNREACHABLE_MESSAGE
            : 'لم يستجب الرابط في الوقت المحدد — قد تكون الشبكة بطيئة، أو أن الموقع يحجب العرض.'}
        </p>
      </div>
    </div>
  )
}
