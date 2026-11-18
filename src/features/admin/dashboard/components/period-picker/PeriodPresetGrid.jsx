import { PRESET_PERIODS } from './periodPickerConstants.js'

export function PeriodPresetGrid({ timePeriod, onSelectPresetPeriod }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
      {PRESET_PERIODS.map(p => (
        <button
          key={p.id}
          onClick={() => onSelectPresetPeriod(p.id)}
          style={{
            padding: '8px 12px',
            background: timePeriod === p.id ? 'var(--color-primary-container)' : 'transparent',
            color: timePeriod === p.id ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)',
            border: '1px solid rgba(210, 121, 175, 0.2)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: timePeriod === p.id ? '600' : 'normal'
          }}
        >
          {p.label}
        </button>
      ))}
    </div>
  )
}
