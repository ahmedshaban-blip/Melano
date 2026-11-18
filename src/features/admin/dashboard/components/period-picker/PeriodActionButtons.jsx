export function PeriodActionButtons({ onApplyCustomPeriod, onResetPeriod }) {
  return (
    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
      <button
        onClick={onApplyCustomPeriod}
        style={{
          flex: 1,
          padding: '8px 16px',
          background: 'var(--color-primary)',
          color: 'var(--color-on-primary)',
          border: 'none',
          borderRadius: 'var(--radius-md)',
          cursor: 'pointer',
          fontSize: '12px',
          fontWeight: 'bold'
        }}
      >
        تطبيق مخصص
      </button>
      <button
        onClick={onResetPeriod}
        style={{
          padding: '8px 12px',
          background: 'transparent',
          color: 'var(--color-on-surface-variant)',
          border: '1px solid var(--color-outline-variant)',
          borderRadius: 'var(--radius-md)',
          cursor: 'pointer',
          fontSize: '12px'
        }}
      >
        إعادة تعيين
      </button>
    </div>
  )
}
