export function ImageAuditStatusPanels({ isAuditing, progress, auditError, hasRun, findings, auditedCount }) {
  return (
    <>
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
    </>
  )
}
