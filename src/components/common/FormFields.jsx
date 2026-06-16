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

export function QuantityStepper({ quantity }) {
  return (
    <div className="quantity-stepper" aria-label="كمية المنتج">
      <button type="button">−</button>
      <span>{quantity}</span>
      <button type="button">+</button>
    </div>
  )
}
