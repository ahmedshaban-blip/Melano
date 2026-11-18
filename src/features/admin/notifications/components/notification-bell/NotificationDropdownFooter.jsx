import { Link } from 'react-router-dom'

export function NotificationDropdownFooter({ onClose }) {
  return (
    <div
      style={{
        padding: '10px 16px',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
        textAlign: 'center'
      }}
    >
      <Link
        to="/admin/inventory"
        onClick={onClose}
        style={{
          color: 'var(--gold-600, #735c00)',
          fontSize: '12px',
          fontWeight: '600',
          textDecoration: 'none',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px'
        }}
      >
        عرض جدول المخزون بالكامل
        <span className="material-symbols-outlined text-[14px]">arrow_left</span>
      </Link>
    </div>
  )
}
