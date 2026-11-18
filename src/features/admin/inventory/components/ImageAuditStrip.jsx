import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'
import { productImageUrlFallback } from '../../../catalog/index.js'

/**
 * A horizontal strip of every queued finding, so the admin sees where the
 * current card sits and can jump straight to any other without stepping
 * through one by one.
 *
 * @param {{
 *   findings: Array<{ id: string, title: string, url: string, state: 'broken' | 'unverified' }>,
 *   currentId?: string,
 *   onSelect: (productId: string) => void,
 * }} props
 */
export function ImageAuditStrip({ findings, currentId, onSelect }) {
  if (findings.length <= 1) return null

  return (
    <div
      className="image-audit-strip"
      style={{ display: 'flex', gap: '10px', overflowX: 'auto', padding: '4px 2px 10px' }}
      role="list"
      aria-label="كل الصور التي تحتاج إصلاحاً"
    >
      {findings.map((finding, index) => {
        const isCurrent = finding.id === currentId
        return (
          <button
            key={finding.id}
            type="button"
            role="listitem"
            className="action-btn action-btn--ghost"
            onClick={() => onSelect(finding.id)}
            aria-current={isCurrent}
            title={finding.title}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              padding: '8px',
              flexShrink: 0,
              width: '84px',
              border: isCurrent ? '2px solid var(--color-primary)' : '2px solid transparent',
              borderRadius: 'var(--radius-md, 10px)',
            }}
          >
            <span style={{ position: 'relative' }}>
              <OptimizedImage
                src={finding.url || productImageUrlFallback()}
                alt={finding.title}
                width="56"
                height="70"
                widths={[56, 112]}
                sizes="56px"
                containerStyle={{ width: '56px', height: '70px', flexShrink: 0 }}
              />
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '-4px',
                  insetInlineEnd: '-4px',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: finding.state === 'broken' ? '#b3261e' : '#a86a00',
                  color: '#fff',
                  fontSize: '0.7rem',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {index + 1}
              </span>
            </span>
            <span className="font-label-sm" style={{ maxWidth: '70px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {finding.title}
            </span>
          </button>
        )
      })}
    </div>
  )
}
