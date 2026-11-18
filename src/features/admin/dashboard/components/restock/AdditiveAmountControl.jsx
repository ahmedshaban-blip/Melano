const STEP_BUTTON_STYLE = {
  width: '40px',
  height: '40px',
  borderRadius: '50%',
  border: '1px solid var(--color-outline-variant)',
  backgroundColor: 'var(--color-surface)',
  fontSize: '18px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
}

export function AdditiveAmountControl({ restockAmount, onAmountChange, onDecrement, onIncrement }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>
        ➕ أو إضافة كمية محددة فوق الحالي:
      </label>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', direction: 'ltr' }}>
        <button
          type="button"
          onClick={onDecrement}
          style={STEP_BUTTON_STYLE}
        >
          -
        </button>
        <input
          type="number"
          value={restockAmount}
          onChange={(e) => onAmountChange(e.target.value)}
          style={{ flex: 1, height: '40px', border: '1px solid var(--color-outline-variant)', borderRadius: 'var(--radius-md)', textAlign: 'center', fontSize: '16px', fontWeight: 'bold' }}
        />
        <button
          type="button"
          onClick={onIncrement}
          style={STEP_BUTTON_STYLE}
        >
          +
        </button>
      </div>
    </div>
  )
}
