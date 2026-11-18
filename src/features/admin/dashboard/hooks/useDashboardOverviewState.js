import { useEffect, useState } from 'react'
import { defaultMetrics } from '../constants.js'
import { createFilterParams, hasFilterParamsChanged } from './dashboardFilters.js'
import { loadDashboardData } from './dashboardLoader.js'
import { paginateActivities } from './activitiesPagination.js'

/**
 * Owns the dashboard overview state: the loaded metrics/chart/activities, the
 * store-settings form state, the loading filter sync, and the load effect.
 *
 * The effect's setters are all local `useState` setters, so its dependency
 * array stays exactly the four filter signals that must trigger a reload.
 */
export function useDashboardOverviewState({ timePeriod, appliedCustomStart, appliedCustomEnd, refreshKey }) {
  const [metrics, setMetrics] = useState(defaultMetrics)
  const [chartData, setChartData] = useState([])
  const [spotlightProducts, setSpotlightProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  const [shippingFeeInput, setShippingFeeInput] = useState('50')
  const [codFeeInput, setCodFeeInput] = useState('15')
  const [phoneInput, setPhoneInput] = useState('01013857887')
  const [freeShippingThresholdInput, setFreeShippingThresholdInput] = useState('250')
  const [freeShippingActiveInput, setFreeShippingActiveInput] = useState('true')
  const [walletNumberInput, setWalletNumberInput] = useState('01013857887')
  const [instapayAddressInput, setInstapayAddressInput] = useState('')
  const [instapayPhoneInput, setInstapayPhoneInput] = useState('')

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
        setMetrics, setChartData, setSpotlightProducts, setAllActivities, setActivitiesPage,
        setIsLoading, setDashboardError, setShippingFeeInput, setCodFeeInput, setPhoneInput,
        setFreeShippingThresholdInput, setFreeShippingActiveInput, setWalletNumberInput,
        setInstapayAddressInput, setInstapayPhoneInput,
      },
    })
    return () => {
      isMounted = false
    }
  }, [timePeriod, appliedCustomStart, appliedCustomEnd, refreshKey])

  const { activities, activitiesHasMore, activitiesTotalCount } = paginateActivities(
    allActivities,
    activitiesPage,
    activitiesPageSize,
  )

  return {
    metrics, chartData, spotlightProducts, isLoading, dashboardError, setDashboardError,
    allActivities, activitiesPage, setActivitiesPage, activitiesPageSize, setActivitiesPageSize,
    activities, activitiesHasMore, activitiesTotalCount,
    shippingFeeInput, setShippingFeeInput, codFeeInput, setCodFeeInput, phoneInput, setPhoneInput,
    freeShippingThresholdInput, setFreeShippingThresholdInput, freeShippingActiveInput, setFreeShippingActiveInput,
    walletNumberInput, setWalletNumberInput, instapayAddressInput, setInstapayAddressInput,
    instapayPhoneInput, setInstapayPhoneInput,
  }
}
