import { useImageAuditQueue } from './useImageAuditQueue.js'
import { useImageAuditRun } from './useImageAuditRun.js'
import { useImageAuditCursor } from './useImageAuditCursor.js'
import { useImageAuditRepair } from './useImageAuditRepair.js'

/**
 * Scans every product's first image URL the way the storefront loads it and
 * keeps a working queue of the ones needing attention.
 *
 * The queue self-heals: when a product is fixed in another tab, that product is
 * dropped from the list here (via cross-tab sync), so the admin never has to
 * re-run the whole scan. See PRODUCT_IMAGE_FIXED_CHANNEL.
 *
 * Read-only with respect to the catalogue — it never writes products.
 */
export function useImageLinkAudit() {
  const queue = useImageAuditQueue()
  const cursor = useImageAuditCursor({ findings: queue.findings, findingsRef: queue.findingsRef })
  const run = useImageAuditRun({
    setIsAuditing: queue.setIsAuditing,
    setFindings: queue.setFindings,
    setCurrentIndex: cursor.setCurrentIndex,
  })
  const repair = useImageAuditRepair({
    findings: queue.findings,
    setFindings: queue.setFindings,
    removeProduct: queue.removeProduct,
  })

  return {
    isAuditing: queue.isAuditing,
    progress: run.progress,
    findings: queue.findings,
    brokenCount: cursor.brokenCount,
    auditedCount: run.auditedCount,
    auditError: run.auditError,
    hasRun: run.hasRun,
    currentFinding: cursor.currentFinding,
    currentIndex: cursor.currentIndex,
    runAudit: run.runAudit,
    goNext: cursor.goNext,
    goPrevious: cursor.goPrevious,
    setCurrentProduct: cursor.setCurrentProduct,
    retryFinding: repair.retryFinding,
    refreshProduct: repair.refreshProduct,
  }
}
