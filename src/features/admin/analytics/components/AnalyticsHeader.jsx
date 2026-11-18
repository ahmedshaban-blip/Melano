import { DatePickerPopover } from './analytics-header/DatePickerPopover.jsx'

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
          <DatePickerPopover
            timePeriod={timePeriod}
            setTimePeriod={setTimePeriod}
            customStart={customStart}
            setCustomStart={setCustomStart}
            customEnd={customEnd}
            setCustomEnd={setCustomEnd}
            setAppliedCustomStart={setAppliedCustomStart}
            setAppliedCustomEnd={setAppliedCustomEnd}
            setIsDatePickerOpen={setIsDatePickerOpen}
          />
        )}
      </div>
    </header>
  )
}
