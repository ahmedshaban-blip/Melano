export function BrokenImageCardActions({ finding, total, onFix, onRetry, onPrevious, onNext }) {
  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      <button className="action-btn action-btn--accent" onClick={onFix}>
        <span className="material-symbols-outlined">edit</span>
        إصلاح الصورة
      </button>
      {finding.state === 'unverified' ? (
        <button className="action-btn" onClick={onRetry}>
          <span className="material-symbols-outlined">refresh</span>
          إعادة المحاولة
        </button>
      ) : null}
      {total > 1 ? (
        <>
          <button className="action-btn action-btn--ghost" onClick={onPrevious} aria-label="الصورة السابقة">
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
          <button className="action-btn action-btn--ghost" onClick={onNext} aria-label="الصورة التالية">
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
        </>
      ) : null}
    </div>
  )
}
