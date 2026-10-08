export function createFilterParams({ timePeriod, appliedCustomStart, appliedCustomEnd, refreshKey }) {
  return { timePeriod, appliedCustomStart, appliedCustomEnd, refreshKey }
}

export function hasFilterParamsChanged(prevFilterParams, filterParams) {
  return (
    prevFilterParams.timePeriod !== filterParams.timePeriod ||
    prevFilterParams.appliedCustomStart !== filterParams.appliedCustomStart ||
    prevFilterParams.appliedCustomEnd !== filterParams.appliedCustomEnd ||
    prevFilterParams.refreshKey !== filterParams.refreshKey
  )
}