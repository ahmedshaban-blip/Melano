export function RestockDrawerHeader({ onClose }) {
  return (
    <div className="drawer-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div>
        <h3 style={{ margin: 0 }}>تحديث وتعديل كمية المخزون</h3>
        <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--color-outline)' }}>تعديل الكمية المباشرة أو الإضافة السريعة</p>
      </div>
      <button className="close-btn" onClick={onClose}>
        <span className="material-symbols-outlined">close</span>
      </button>
    </div>
  )
}
