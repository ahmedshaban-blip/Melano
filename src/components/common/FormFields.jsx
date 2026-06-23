export function TextField({ label, name, type = 'text', placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input name={name} placeholder={placeholder} type={type} />
    </label>
  )
}

export function SelectField({ label, name, options }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select name={name}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

export function RadioCard({ label, name, value }) {
  return (
    <label className="radio-card">
      <input name={name} type="radio" value={value} />
      <span>{label}</span>
    </label>
  )
}

export function QuantityStepper({ quantity, onDecrease, onIncrease, onChange, min = 1 }) {
  const handleInputChange = (e) => {
    const rawVal = e.target.value
    if (rawVal === '') {
      if (onChange) onChange(1)
      return
    }
    const val = parseInt(rawVal)
    if (!isNaN(val) && onChange) {
      onChange(val)
    }
  }

  return (
    <div className="quantity-stepper" aria-label="كمية المنتج">
      <button type="button" onClick={onDecrease} disabled={quantity <= min} aria-label="تقليل الكمية">−</button>
      <input 
        type="number" 
        value={quantity} 
        onChange={handleInputChange}
        style={{
          width: '50px',
          border: 'none',
          background: 'transparent',
          textAlign: 'center',
          fontSize: '16px',
          fontWeight: 'bold',
          color: 'var(--color-on-surface)',
          outline: 'none',
        }}
      />
      <button type="button" onClick={onIncrease} aria-label="زيادة الكمية">+</button>
    </div>
  )
}
