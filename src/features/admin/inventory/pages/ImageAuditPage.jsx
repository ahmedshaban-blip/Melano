import { useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useImageLinkAudit } from '../hooks/useImageLinkAudit.js'
import { BrokenImageCard } from '../components/BrokenImageCard.jsx'
import { ImageAuditStrip } from '../components/ImageAuditStrip.jsx'

/**
 * A focused workspace for cleaning up product images that the storefront cannot
 * display. Scan once, fix each image in a new tab, and watch the queue shrink —
 * no need to re-scan after every fix.
 */
export default function ImageAuditPage() {
  const navigate = useNavigate()
  const audit = useImageLinkAudit()
  const {
    isAuditing,
    progress,
    findings,
    brokenCount,
    auditedCount,
    auditError,
    hasRun,
    currentFinding,
    currentIndex,
    runAudit,
    goNext,
    goPrevious,
    setCurrentProduct,
    retryFinding,
    refreshProduct,
  } = audit

  // "إصلاح" opens the product editor in a NEW tab so this queue survives.
  const openEditor = useCallback((productId) => {
    window.open(`/admin/inventory/${productId}/edit`, '_blank', 'noopener,noreferrer')
  }, [])

  // Returning to this tab after a fix: reconcile the product that was open, in
  // case the cross-tab broadcast was missed.
  useEffect(() => {
    const onFocus = () => {
      const openId = window.sessionStorage.getItem('melano:image-audit:editing')
      if (!openId) return
      window.sessionStorage.removeItem('melano:image-audit:editing')
      refreshProduct(openId)
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refreshProduct])

  const handleFix = useCallback((productId) => {
    try {
      window.sessionStorage.setItem('melano:image-audit:editing', productId)
    } catch {
      // Best-effort; the cross-tab broadcast is the primary mechanism.
    }
    openEditor(productId)
  }, [openEditor])

  return (
    <>
      <header className="dashboard-header">
        <div>
          <h2>فحص صور المنتجات</h2>
          <p className="text-on-surface-variant font-body-md">
            اعرض الصور التي لا تظهر في المتجر وأصلح كل واحدة على حدة.
          </p>
        </div>
        <div className="header-actions">
          <button className="action-btn" onClick={() => navigate('/admin/inventory')}>
            <span className="material-symbols-outlined">arrow_forward</span>
            رجوع للمخزون
          </button>
          <button className="action-btn action-btn--accent" onClick={runAudit} disabled={isAuditing}>
            <span className="material-symbols-outlined">image_search</span>
            {isAuditing ? 'جاري الفحص…' : hasRun ? 'إعادة الفحص' : 'ابدأ الفحص'}
          </button>
        </div>
      </header>

      {isAuditing ? (
        <div className="luxury-dashboard-card" style={{ padding: '16px' }} role="status">
          جاري الفحص… {progress.done} / {progress.total}
        </div>
      ) : null}

      {auditError ? (
        <div role="alert" className="luxury-dashboard-card" style={{ marginBottom: '16px', color: 'var(--color-error)', padding: '16px' }}>
          {auditError}
        </div>
      ) : null}

      {!hasRun && !isAuditing ? (
        <div className="luxury-dashboard-card" style={{ padding: '32px', textAlign: 'center' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '2.5rem', color: 'var(--color-primary)' }}>
            image_search
          </span>
          <p style={{ margin: '12px 0 0' }}>
            اضغط «ابدأ الفحص» للتحقق من كل صور المنتجات كما يعرضها المتجر.
          </p>
        </div>
      ) : null}

      {hasRun && !isAuditing && findings.length === 0 ? (
        <div className="luxury-dashboard-card" style={{ padding: '32px', textAlign: 'center' }} role="status">
          <span className="material-symbols-outlined" style={{ fontSize: '2.5rem', color: '#1a7f37' }}>
            check_circle
          </span>
          <p style={{ margin: '12px 0 0', color: '#1a7f37', fontWeight: 600 }}>
            ✓ كل الصور ({auditedCount}) قابلة للعرض بنجاح.
          </p>
        </div>
      ) : null}

      {hasRun && findings.length > 0 ? (
        <>
          <p className="text-on-surface-variant" style={{ margin: '0 0 12px' }} role="status">
            {findings.length} صورة تحتاج انتباهك (منها {brokenCount} لا يمكن عرضها) من أصل {auditedCount}.
          </p>

          <ImageAuditStrip
            findings={findings}
            currentId={currentFinding?.id}
            onSelect={setCurrentProduct}
          />

          <BrokenImageCard
            finding={currentFinding}
            position={currentIndex}
            total={findings.length}
            onFix={() => handleFix(currentFinding.id)}
            onRetry={() => retryFinding(currentFinding.id)}
            onPrevious={goPrevious}
            onNext={goNext}
          />
        </>
      ) : null}
    </>
  )
}
