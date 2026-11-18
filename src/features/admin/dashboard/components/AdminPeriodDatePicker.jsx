import { PeriodPresetGrid } from './period-picker/PeriodPresetGrid.jsx'
import { CustomPeriodFields } from './period-picker/CustomPeriodFields.jsx'
import { PeriodActionButtons } from './period-picker/PeriodActionButtons.jsx'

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
        <PeriodPresetGrid timePeriod={timePeriod} onSelectPresetPeriod={onSelectPresetPeriod} />
        <CustomPeriodFields
          customStart={customStart}
          customEnd={customEnd}
          onCustomStartChange={onCustomStartChange}
          onCustomEndChange={onCustomEndChange}
        />
        <PeriodActionButtons onApplyCustomPeriod={onApplyCustomPeriod} onResetPeriod={onResetPeriod} />
      </div>
    </>
  )
}
