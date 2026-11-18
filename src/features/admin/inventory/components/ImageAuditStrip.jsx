import { ImageAuditStripItem } from './image-audit/ImageAuditStripItem.jsx'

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
      {findings.map((finding, index) => (
        <ImageAuditStripItem
          key={finding.id}
          finding={finding}
          index={index}
          isCurrent={finding.id === currentId}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
