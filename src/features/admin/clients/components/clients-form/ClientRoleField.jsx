export function ClientRoleField({ value, onChange }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>نوع الحساب *</label>
      <select
        name="role"
        value={value}
        onChange={onChange}
        style={{
          width: '100%', padding: '10px 14px', borderRadius: '8px',
          border: '1px solid var(--color-outline-variant)', background: 'var(--color-surface-container-lowest)',
          fontSize: '14px'
        }}
      >
        <option value="client">عميل عادي</option>
        <option value="admin">مسؤول لوحة التحكم (Admin)</option>
      </select>
    </div>
  )
}
