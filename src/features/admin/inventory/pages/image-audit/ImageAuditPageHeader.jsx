export function ImageAuditPageHeader({ isAuditing, hasRun, onRunAudit, onBack }) {
  return (
    <header className="dashboard-header">
      <div>
        <h2>فحص صور المنتجات</h2>
        <p className="text-on-surface-variant font-body-md">
          اعرض الصور التي لا تظهر في المتجر وأصلح كل واحدة على حدة.
        </p>
      </div>
      <div className="header-actions">
        <button className="action-btn" onClick={onBack}>
          <span className="material-symbols-outlined">arrow_forward</span>
          رجوع للمخزون
        </button>
        <button className="action-btn action-btn--accent" onClick={onRunAudit} disabled={isAuditing}>
          <span className="material-symbols-outlined">image_search</span>
          {isAuditing ? 'جاري الفحص…' : hasRun ? 'إعادة الفحص' : 'ابدأ الفحص'}
        </button>
      </div>
    </header>
  )
}
