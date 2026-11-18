export function InventoryFilterField({ id, label, value, onChange, children }) {
  return (
    <div className="toolbar-filter-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={onChange}>
        {children}
      </select>
    </div>
  )
}
