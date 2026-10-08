const baseInputStyle = {
  width: '100%',
  padding: '0.75rem',
  border: '1px solid var(--color-outline-variant)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--color-surface)'
}

export default function AddressModalField({
  id,
  label,
  value,
  onChange,
  required = false,
  placeholder,
  extraInputProps = {},
  extraInputStyle,
}) {
  return (
    <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
      <label htmlFor={id} style={{ fontWeight: '600' }}>{label}</label>
      <input
        type="text"
        id={id}
        value={value}
        onChange={onChange}
        {...(required ? { required: true } : {})}
        {...(placeholder ? { placeholder } : {})}
        style={extraInputStyle ? { ...baseInputStyle, ...extraInputStyle } : baseInputStyle}
        {...extraInputProps}
      />
    </div>
  )
}