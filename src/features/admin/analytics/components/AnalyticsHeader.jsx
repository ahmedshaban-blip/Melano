export function AnalyticsHeader({
  getPeriodLabel,
  isDatePickerOpen,
  setIsDatePickerOpen,
  timePeriod,
  setTimePeriod,
  customStart,
  setCustomStart,
  customEnd,
  setCustomEnd,
  setAppliedCustomStart,
  setAppliedCustomEnd,
}) {
  return (
    <header className="dashboard-header" style={{ marginTop: '-12px' }}>
      <div>
        <p className="font-body-md text-on-surface-variant">تقارير المبيعات، الفئات، تفضيلات العملاء وتحليلات المنتجات.</p>
      </div>
      <div className="header-actions" style={{ position: 'relative' }}>
        <button
          className="date-badge"
          onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            background: 'var(--color-surface-container-low)',
            border: '1px solid rgba(208, 197, 175, 0.3)',
            padding: '8px 16px',
            borderRadius: 'var(--radius-lg)',
            color: 'var(--color-on-surface)',
            fontFamily: 'inherit',
            fontSize: 'inherit',
            fontWeight: '500'
          }}
        >
          <span className="material-symbols-outlined text-[20px]">calendar_today</span>
          <span>{getPeriodLabel()}</span>
          <span className="material-symbols-outlined text-[16px]" style={{ marginRight: '4px' }}>
            expand_more
          </span>
        </button>

        {isDatePickerOpen && (
          <>
            <div
              style={{ position: 'fixed', inset: 0, zIndex: 998, background: 'transparent' }}
              onClick={() => setIsDatePickerOpen(false)}
            />

            <div
              className="date-picker-popover"
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                marginTop: '8px',
                backgroundColor: 'var(--color-surface-container-lowest)',
                border: '1px solid rgba(208, 197, 175, 0.25)',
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
                {[
                  { key: 'all', label: 'جميع الأوقات' },
                  { key: '7-days', label: 'آخر 7 أيام' },
                  { key: '30-days', label: 'آخر 30 يوماً' },
                  { key: 'year', label: 'السنة الحالية' }
                ].map(p => (
                  <button
                    key={p.key}
                    onClick={() => { setTimePeriod(p.key); setAppliedCustomStart(null); setAppliedCustomEnd(null); setIsDatePickerOpen(false); }}
                    style={{
                      padding: '8px 12px',
                      background: timePeriod === p.key ? 'var(--color-primary-container)' : 'transparent',
                      color: timePeriod === p.key ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)',
                      border: '1px solid rgba(208, 197, 175, 0.2)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: timePeriod === p.key ? '600' : 'normal'
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div style={{ borderTop: '1px solid rgba(208, 197, 175, 0.15)', paddingTop: '16px' }}>
                <p style={{ margin: '0 0 8px 0', fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)' }}>أو اختر فترة مخصصة:</p>
                <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '12px' }}>من:</span>
                    <input
                      type="date"
                      value={customStart}
                      onChange={(e) => setCustomStart(e.target.value)}
                      style={{
                        padding: '6px 12px',
                        border: '1px solid var(--color-outline-variant)',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '12px',
                        fontFamily: 'inherit',
                        background: 'var(--color-surface-container-lowest)',
                        color: 'var(--color-on-surface)'
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '12px' }}>إلى:</span>
                    <input
                      type="date"
                      value={customEnd}
                      onChange={(e) => setCustomEnd(e.target.value)}
                      style={{
                        padding: '6px 12px',
                        border: '1px solid var(--color-outline-variant)',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '12px',
                        fontFamily: 'inherit',
                        background: 'var(--color-surface-container-lowest)',
                        color: 'var(--color-on-surface)'
                      }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <button
                  onClick={() => {
                    if (!customStart) {
                      alert('يرجى تحديد تاريخ البدء للفترة المخصصة.')
                      return
                    }
                    setTimePeriod('custom')
                    setAppliedCustomStart(customStart)
                    setAppliedCustomEnd(customEnd)
                    setIsDatePickerOpen(false)
                  }}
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
                  onClick={() => {
                    setCustomStart('')
                    setCustomEnd('')
                    setAppliedCustomStart(null)
                    setAppliedCustomEnd(null)
                    setTimePeriod('30-days')
                    setIsDatePickerOpen(false)
                  }}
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
        )}
      </div>
    </header>
  )
}
