import { PERIOD_PRESETS } from './periodPresets.js'

export function DatePresetList({ timePeriod, setTimePeriod, setAppliedCustomStart, setAppliedCustomEnd, setIsDatePickerOpen }) {
  return (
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
  )
}
