import { useImageLinkAudit } from '../hooks/useImageLinkAudit.js'
import { useImageAuditPageActions } from './image-audit/useImageAuditPageActions.js'
import { ImageAuditPageHeader } from './image-audit/ImageAuditPageHeader.jsx'
import { ImageAuditStatusPanels } from './image-audit/ImageAuditStatusPanels.jsx'
import { ImageAuditFindingsView } from './image-audit/ImageAuditFindingsView.jsx'

/**
 * A focused workspace for cleaning up product images that the storefront cannot
 * display. Scan once, fix each image in a new tab, and watch the queue shrink —
 * no need to re-scan after every fix.
 */
export default function ImageAuditPage() {
  const audit = useImageLinkAudit()
  const { handleFix, onBack } = useImageAuditPageActions({ refreshProduct: audit.refreshProduct })

  return (
    <>
      <ImageAuditPageHeader
        isAuditing={audit.isAuditing}
        hasRun={audit.hasRun}
        onRunAudit={audit.runAudit}
        onBack={onBack}
      />

      <ImageAuditStatusPanels
        isAuditing={audit.isAuditing}
        progress={audit.progress}
        auditError={audit.auditError}
        hasRun={audit.hasRun}
        findings={audit.findings}
        auditedCount={audit.auditedCount}
      />

      {audit.hasRun && audit.findings.length > 0 ? (
        <ImageAuditFindingsView
          findings={audit.findings}
          currentFinding={audit.currentFinding}
          currentIndex={audit.currentIndex}
          brokenCount={audit.brokenCount}
          auditedCount={audit.auditedCount}
          onSelect={audit.setCurrentProduct}
          onFix={() => handleFix(audit.currentFinding.id)}
          onRetry={() => audit.retryFinding(audit.currentFinding.id)}
          onPrevious={audit.goPrevious}
          onNext={audit.goNext}
        />
      ) : null}
    </>
  )
}
