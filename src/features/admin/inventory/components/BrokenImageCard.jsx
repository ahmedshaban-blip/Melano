import { BrokenImageCardStatusBadge } from './image-audit/BrokenImageCardStatusBadge.jsx'
import { BrokenImageCardDetails } from './image-audit/BrokenImageCardDetails.jsx'
import { BrokenImageCardActions } from './image-audit/BrokenImageCardActions.jsx'
import { STATE_COPY } from './image-audit/imageAuditStateCopy.js'

/**
 * The focused view of a single image that needs attention: what it is, why it
 * failed, and the one action that fixes it.
 */
export function BrokenImageCard({ finding, position, total, onFix, onRetry, onPrevious, onNext }) {
  if (!finding) return null
  const stateCopy = STATE_COPY[finding.state] ?? STATE_COPY.broken

  return (
    <article className="luxury-dashboard-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <BrokenImageCardStatusBadge stateCopy={stateCopy} position={position} total={total} />

      <BrokenImageCardDetails finding={finding} stateCopy={stateCopy} />

      <BrokenImageCardActions
        finding={finding}
        total={total}
        onFix={onFix}
        onRetry={onRetry}
        onPrevious={onPrevious}
        onNext={onNext}
      />
    </article>
  )
}
