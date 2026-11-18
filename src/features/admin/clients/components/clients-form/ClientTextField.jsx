export function ClientTextField({ label, name, type = 'text', value, onChange, placeholder, required, minLength }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>{label}</label>
      <input
        type={type}
        name={name}
        required={required}
        minLength={minLength}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{
          width: '100%', padding: '10px 14px', borderRadius: '8px',
          border: '1px solid var(--color-outline-variant)', background: 'var(--color-surface-container-lowest)',
          fontSize: '14px'
        }}
      />
    </div>
  )
}
