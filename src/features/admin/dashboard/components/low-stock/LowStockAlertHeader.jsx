import { Link } from 'react-router-dom'

export function LowStockAlertHeader({ totalAlerts }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span className="material-symbols-outlined" style={{ color: 'var(--color-danger, #ba1a1a)', fontSize: '24px' }}>warning</span>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--color-danger-container, #ffdad6)' }}>
          تنبيه حرج للمخزون ({totalAlerts} منتج يحتاج انتباهك)
        </h3>
      </div>
      <Link
        to="/admin/inventory"
        style={{
          color: 'var(--gold-600, #735c00)',
          fontSize: '13px',
          fontWeight: '600',
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}
      >
        إدارة المخزون
        <span className="material-symbols-outlined text-[16px]">arrow_left</span>
      </Link>
    </div>
  )
}
