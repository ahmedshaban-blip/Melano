import { orderStatusLabels } from '../../services/orderService.js'

export function OrdersTableControls({ totalOrders, statusFilter, setStatusFilter }) {
  return (
    <div className="controls-bar" style={{ backgroundColor: 'var(--color-surface-container-lowest)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <h3 className="font-headline-sm" style={{ fontSize: '20px', margin: 0, fontWeight: '600' }}>سجل الطلبات</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <label htmlFor="table-status-filter" style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)' }}>
          الحالة:
        </label>
        <select
          id="table-status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter && setStatusFilter(e.target.value)}
          style={{
            padding: '6px 12px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-outline-variant)',
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-on-surface)',
            fontWeight: '600',
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          <option value="all">الكل ({totalOrders})</option>
          {Object.entries(orderStatusLabels).map(([statusKey, label]) => (
            <option key={statusKey} value={statusKey}>{label}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
