import { useState } from 'react'
import { getPeriodLabel, MISSING_START_DATE_MESSAGE } from './periodLabel.js'

export { getPeriodLabel } from './periodLabel.js'

/**
 * Owns the dashboard period picker: the open flag, the preset/custom period
 * transitions, and the label shown in the header.
 *
 * The draft and applied custom dates are kept separate on purpose — the draft
 * only becomes the queried range once the user applies it, so typing a date
 * does not refetch the dashboard mid-edit.
 */
export function useDashboardPeriod({
  timePeriod,
  setTimePeriod,
  customStart,
  setCustomStart,
  customEnd,
  setCustomEnd,
  appliedCustomStart,
  setAppliedCustomStart,
  appliedCustomEnd,
  setAppliedCustomEnd,
}) {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)

  const closeDatePicker = () => setIsDatePickerOpen(false)

  const handlePeriodChange = (e) => {
    const val = e.target.value
    setTimePeriod(val)
    if (val !== 'custom') {
      setAppliedCustomStart(null)
      setAppliedCustomEnd(null)
    }
  }

  const selectPresetPeriod = (periodId) => {
    setTimePeriod(periodId)
    setAppliedCustomStart(null)
    setAppliedCustomEnd(null)
    closeDatePicker()
  }

  const applyCustomPeriod = () => {
    if (!customStart) {
      alert(MISSING_START_DATE_MESSAGE)
      return
    }
    setTimePeriod('custom')
    setAppliedCustomStart(customStart)
    setAppliedCustomEnd(customEnd)
    closeDatePicker()
  }

  const resetPeriod = () => {
    setCustomStart('')
    setCustomEnd('')
    setAppliedCustomStart(null)
    setAppliedCustomEnd(null)
    setTimePeriod('all')
    closeDatePicker()
  }

  return {
    isDatePickerOpen,
    setIsDatePickerOpen,
    periodLabel: getPeriodLabel({ timePeriod, appliedCustomStart, appliedCustomEnd }),
    handlePeriodChange,
    closeDatePicker,
    selectPresetPeriod,
    applyCustomPeriod,
    resetPeriod,
  }
}
