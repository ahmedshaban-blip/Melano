import { useEffect, useState } from 'react'
import { defaultMetrics } from '../constants.js'
import { createFilterParams, hasFilterParamsChanged } from './dashboardFilters.js'
import { loadDashboardData } from './dashboardLoader.js'
import { paginateActivities } from './activitiesPagination.js'
import { useDashboardSettingsState } from './useDashboardSettingsState.js'

/** Owns dashboard overview state, store-settings state, and the load effect. */
export function useDashboardOverviewState({ timePeriod, appliedCustomStart, appliedCustomEnd, refreshKey }) {
  const [metrics, setMetrics] = useState(defaultMetrics)
  const [chartData, setChartData] = useState([])
  const [spotlightProducts, setSpotlightProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')
  const { settingsSetters, ...settingsState } = useDashboardSettingsState()

  const [allActivities, setAllActivities] = useState([])
  const [activitiesPage, setActivitiesPage] = useState(0)
  const [activitiesPageSize, setActivitiesPageSize] = useState(20)

  const filterParams = createFilterParams({ timePeriod, appliedCustomStart, appliedCustomEnd, refreshKey })
  const [prevFilterParams, setPrevFilterParams] = useState(filterParams)

  if (hasFilterParamsChanged(prevFilterParams, filterParams)) {
    setPrevFilterParams(filterParams)
    setIsLoading(true)
  }

  useEffect(() => {
    let isMounted = true
    loadDashboardData({
      timePeriod,
      appliedCustomStart,
      appliedCustomEnd,
      isActive: () => isMounted,
      setters: {
        setMetrics,
        setChartData,
        setSpotlightProducts,
        setAllActivities,
        setActivitiesPage,
        setIsLoading,
        setDashboardError,
        ...settingsSetters,
      },
    })
    return () => {
      isMounted = false
    }
  }, [timePeriod, appliedCustomStart, appliedCustomEnd, refreshKey, settingsSetters])

  const { activities, activitiesHasMore, activitiesTotalCount } = paginateActivities(
    allActivities,
    activitiesPage,
    activitiesPageSize
  )

  return {
    metrics,
    chartData,
    spotlightProducts,
    isLoading,
    dashboardError,
    setDashboardError,
    allActivities,
    activitiesPage,
    setActivitiesPage,
    activitiesPageSize,
    setActivitiesPageSize,
    activities,
    activitiesHasMore,
    activitiesTotalCount,
    ...settingsState,
  }
}
