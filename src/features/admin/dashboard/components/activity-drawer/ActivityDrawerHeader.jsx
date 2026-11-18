export function ActivityDrawerHeader({ onClose }) {
  return (
    <div className="drawer-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div>
        <h3 style={{ margin: 0 }}>سجل الأنشطة والإشعارات</h3>
        <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--color-outline)' }}>
          إشعارات لحظية وتتبع التغييرات
        </p>
      </div>
      <button className="close-btn" onClick={onClose}>
        <span className="material-symbols-outlined">close</span>
      </button>
    </div>
  )
}
