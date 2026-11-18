export function InventoryToolbarActions({
  isFilterOpen,
  setIsFilterOpen,
  isExporting,
  handleExport,
  onOpenBulkDiscount,
  onOpenImageAudit,
}) {
  return (
    <div className="action-buttons">
      <button className="action-btn action-btn--accent" onClick={onOpenBulkDiscount}>
        <span className="material-symbols-outlined">percent</span>
        تخفيض موحد
      </button>
      {onOpenImageAudit ? (
        <button className="action-btn" onClick={onOpenImageAudit}>
          <span className="material-symbols-outlined">image_search</span>
          فحص الصور
        </button>
      ) : null}
      <button
        className={`action-btn ${isFilterOpen ? 'is-active' : ''}`}
        onClick={() => setIsFilterOpen(!isFilterOpen)}
      >
        <span className="material-symbols-outlined">filter_list</span>
        تصفية
      </button>
      <button className="action-btn" onClick={handleExport} disabled={isExporting}>
        <span className="material-symbols-outlined">download</span>
        {isExporting ? 'جاري التصدير...' : 'تصدير'}
      </button>
    </div>
  )
}
