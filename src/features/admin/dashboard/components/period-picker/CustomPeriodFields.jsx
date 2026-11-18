import { DATE_INPUT_STYLE, FIELD_ROW_STYLE } from './periodPickerConstants.js'

export function CustomPeriodFields({ customStart, customEnd, onCustomStartChange, onCustomEndChange }) {
  return (
    <div style={{ borderTop: '1px solid rgba(210, 121, 175, 0.15)', paddingTop: '16px' }}>
      <p style={{ margin: '0 0 8px 0', fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)' }}>أو اختر فترة مخصصة:</p>
      <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
        <div style={FIELD_ROW_STYLE}>
          <span style={{ fontSize: '12px' }}>من:</span>
          <input
            type="date"
            value={customStart}
            onChange={onCustomStartChange}
            style={DATE_INPUT_STYLE}
          />
        </div>
        <div style={FIELD_ROW_STYLE}>
          <span style={{ fontSize: '12px' }}>إلى:</span>
          <input
            type="date"
            value={customEnd}
            onChange={onCustomEndChange}
            style={DATE_INPUT_STYLE}
          />
        </div>
      </div>
    </div>
  )
}
