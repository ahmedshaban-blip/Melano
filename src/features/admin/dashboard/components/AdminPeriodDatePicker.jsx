const PRESET_PERIODS = [
  { id: 'all', label: 'جميع الأوقات' },
  { id: '7-days', label: 'آخر 7 أيام' },
  { id: '30-days', label: 'آخر 30 يوماً' },
  { id: 'year', label: 'السنة الحالية' },
]

const dateInputStyle = {
  padding: '6px 12px',
  border: '1px solid var(--color-outline-variant)',
  borderRadius: 'var(--radius-md)',
  fontSize: '12px',
  fontFamily: 'inherit',
  background: 'var(--color-surface-container-lowest)',
  color: 'var(--color-on-surface)',
}

const fieldRowStyle = { display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }

export function AdminPeriodDatePicker({
  timePeriod,
  customStart,
  customEnd,
  onClose,
  onCustomStartChange,
  onCustomEndChange,
  onSelectPresetPeriod,
  onApplyCustomPeriod,
  onResetPeriod,
}) {
  return (
    <>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 998,
          background: 'transparent'
        }}
        onClick={onClose}
      />
      <div
        className="date-picker-popover"
        style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          marginTop: '8px',
          backgroundColor: 'var(--color-surface-container-lowest)',
          border: '1px solid rgba(210, 121, 175, 0.25)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--admin-shadow-luxury)',
          padding: '20px',
          zIndex: 999,
          minWidth: '320px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
      >
        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', color: 'var(--color-on-surface)' }}>تصفية حسب التاريخ</h4>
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
        <div style={{ borderTop: '1px solid rgba(210, 121, 175, 0.15)', paddingTop: '16px' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)' }}>أو اختر فترة مخصصة:</p>
          <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
            <div style={fieldRowStyle}>
              <span style={{ fontSize: '12px' }}>من:</span>
              <input
                type="date"
                value={customStart}
                onChange={onCustomStartChange}
                style={dateInputStyle}
              />
            </div>
            <div style={fieldRowStyle}>
              <span style={{ fontSize: '12px' }}>إلى:</span>
              <input
                type="date"
                value={customEnd}
                onChange={onCustomEndChange}
                style={dateInputStyle}
              />
            </div>
          </div>
        </div>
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
      </div>
    </>
  )
}
