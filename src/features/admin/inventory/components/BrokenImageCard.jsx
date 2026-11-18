import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'
import { productImageUrlFallback } from '../../../catalog/index.js'
import { IMAGE_UNREACHABLE_MESSAGE } from '../services/imageUrlVerification.js'

const STATE_COPY = {
  broken: { label: 'لا يمكن عرض الصورة', color: '#b3261e', bg: '#fdecea' },
  unverified: { label: 'تعذّر التحقق (شبكة)', color: '#a86a00', bg: '#fff4e0' },
}

/**
 * The focused view of a single image that needs attention: what it is, why it
 * failed, and the one action that fixes it.
 *
 * @param {{
 *   finding: { id: string, title: string, url: string, state: 'broken' | 'unverified' },
 *   position: number,
 *   total: number,
 *   onFix: () => void,
 *   onRetry: () => void,
 *   onPrevious: () => void,
 *   onNext: () => void,
 * }} props
 */
export function BrokenImageCard({ finding, position, total, onFix, onRetry, onPrevious, onNext }) {
  if (!finding) return null
  const stateCopy = STATE_COPY[finding.state] ?? STATE_COPY.broken

  return (
    <article className="luxury-dashboard-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <span
          role="status"
          style={{
            background: stateCopy.bg,
            color: stateCopy.color,
            padding: '4px 12px',
            borderRadius: '999px',
            fontSize: '0.85rem',
            fontWeight: 600,
          }}
        >
          {stateCopy.label}
        </span>
        {total > 1 ? (
          <span className="text-on-surface-variant font-label-md" aria-live="polite">
            {position + 1} من {total}
          </span>
        ) : null}
      </div>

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

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button className="action-btn action-btn--accent" onClick={onFix}>
          <span className="material-symbols-outlined">edit</span>
          إصلاح الصورة
        </button>
        {finding.state === 'unverified' ? (
          <button className="action-btn" onClick={onRetry}>
            <span className="material-symbols-outlined">refresh</span>
            إعادة المحاولة
          </button>
        ) : null}
        {total > 1 ? (
          <>
            <button className="action-btn action-btn--ghost" onClick={onPrevious} aria-label="الصورة السابقة">
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
            <button className="action-btn action-btn--ghost" onClick={onNext} aria-label="الصورة التالية">
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
          </>
        ) : null}
      </div>
    </article>
  )
}
