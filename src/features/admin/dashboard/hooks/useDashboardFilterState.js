import { useState } from 'react'

export function useDashboardFilterState() {
  const [timePeriod, setTimePeriod] = useState('all')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [appliedCustomStart, setAppliedCustomStart] = useState(null)
  const [appliedCustomEnd, setAppliedCustomEnd] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  return {
    timePeriod, setTimePeriod, customStart, setCustomStart, customEnd, setCustomEnd,
    appliedCustomStart, setAppliedCustomStart, appliedCustomEnd, setAppliedCustomEnd,
    refreshKey, setRefreshKey,
  }
}
