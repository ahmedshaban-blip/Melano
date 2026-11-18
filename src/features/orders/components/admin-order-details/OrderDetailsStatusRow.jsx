import { orderStatusLabels } from '../../services/orderService.js'

export function OrderDetailsStatusRow({ order, isUpdatingStatus, onStatusChange }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--color-surface-container-low)', padding: '16px', borderRadius: 'var(--radius-lg)', flexWrap: 'wrap', gap: '12px' }}>
      <div>
        <span style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', display: 'block' }}>حالة الطلب الحالية</span>
        <span className={`status-badge status-${order.status}`} style={{ marginTop: '4px', display: 'inline-block' }}>
          {orderStatusLabels[order.status] || order.status}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <label style={{ fontSize: '12px', fontWeight: 'bold' }}>تحديث الحالة:</label>
        <select
          value={order.status}
          disabled={isUpdatingStatus}
          onChange={(e) => onStatusChange(order.id, e.target.value)}
          style={{
            padding: '6px 12px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-outline-variant)',
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-on-surface)',
            fontWeight: 'bold',
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          {Object.entries(orderStatusLabels).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
