const PERIOD_PRESETS = [
  { key: 'all', label: 'جميع الأوقات' },
  { key: '7-days', label: 'آخر 7 أيام' },
  { key: '30-days', label: 'آخر 30 يوماً' },
  { key: 'year', label: 'السنة الحالية' },
]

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
    <header className="dashboard-header">
      <div>
        <h2>تحليلات الأداء المتقدمة</h2>
      </div>
      <div className="header-actions">
        <button className="date-badge" onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}>
          <span className="material-symbols-outlined">calendar_today</span>
          <span>{getPeriodLabel()}</span>
          <span className="material-symbols-outlined date-badge__chevron">expand_more</span>
        </button>

        {isDatePickerOpen && (
          <>
            <div className="date-picker-scrim" onClick={() => setIsDatePickerOpen(false)} />

            <div className="date-picker-popover">
              <h4>تصفية حسب التاريخ</h4>

              <div className="date-picker-presets">
                {PERIOD_PRESETS.map((p) => (
                  <button
                    key={p.key}
                    className={`date-preset ${timePeriod === p.key ? 'is-active' : ''}`}
                    onClick={() => {
                      setTimePeriod(p.key)
                      setAppliedCustomStart(null)
                      setAppliedCustomEnd(null)
                      setIsDatePickerOpen(false)
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="date-picker-custom">
                <p>أو اختر فترة مخصصة:</p>
                <label className="date-picker-custom__field">
                  <span>من:</span>
                  <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
                </label>
                <label className="date-picker-custom__field">
                  <span>إلى:</span>
                  <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
                </label>
              </div>

              <div className="date-picker-actions">
                <button
                  className="date-picker-actions__apply"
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
                >
                  تطبيق مخصص
                </button>
                <button
                  className="date-picker-actions__reset"
                  onClick={() => {
                    setCustomStart('')
                    setCustomEnd('')
                    setAppliedCustomStart(null)
                    setAppliedCustomEnd(null)
                    setTimePeriod('30-days')
                    setIsDatePickerOpen(false)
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
