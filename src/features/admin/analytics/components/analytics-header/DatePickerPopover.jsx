import { DatePresetList } from './DatePresetList.jsx'

export function DatePickerPopover({
  timePeriod,
  setTimePeriod,
  customStart,
  setCustomStart,
  customEnd,
  setCustomEnd,
  setAppliedCustomStart,
  setAppliedCustomEnd,
  setIsDatePickerOpen,
}) {
  return (
    <>
      <div className="date-picker-scrim" onClick={() => setIsDatePickerOpen(false)} />

      <div className="date-picker-popover">
        <h4>تصفية حسب التاريخ</h4>

        <DatePresetList
          timePeriod={timePeriod}
          setTimePeriod={setTimePeriod}
          setAppliedCustomStart={setAppliedCustomStart}
          setAppliedCustomEnd={setAppliedCustomEnd}
          setIsDatePickerOpen={setIsDatePickerOpen}
        />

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
  )
}
