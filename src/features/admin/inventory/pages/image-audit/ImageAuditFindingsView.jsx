import { ImageAuditStrip } from '../../components/ImageAuditStrip.jsx'
import { BrokenImageCard } from '../../components/BrokenImageCard.jsx'

export function ImageAuditFindingsView({
  findings,
  currentFinding,
  currentIndex,
  brokenCount,
  auditedCount,
  onSelect,
  onFix,
  onRetry,
  onPrevious,
  onNext,
}) {
  return (
    <>
      <p className="text-on-surface-variant" style={{ margin: '0 0 12px' }} role="status">
        {findings.length} صورة تحتاج انتباهك (منها {brokenCount} لا يمكن عرضها) من أصل {auditedCount}.
      </p>

      <ImageAuditStrip
        findings={findings}
        currentId={currentFinding?.id}
        onSelect={onSelect}
      />

      <BrokenImageCard
        finding={currentFinding}
        position={currentIndex}
        total={findings.length}
        onFix={onFix}
        onRetry={onRetry}
        onPrevious={onPrevious}
        onNext={onNext}
      />
    </>
  )
}
