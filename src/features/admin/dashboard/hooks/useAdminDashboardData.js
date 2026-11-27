/**
 * Dashboard data controller.
 *
 * Composes focused state/action hooks — filter state, the overview state +
 * loader, the store-settings savers, restock, export, and the availability
 * feed — and returns the single flat object the dashboard page consumes.
 *
 * @module hooks/useAdminDashboardData
 */
import { useDashboardFilterState } from './useDashboardFilterState.js'
import { useDashboardOverviewState } from './useDashboardOverviewState.js'
import { useDashboardSettingSavers } from './useDashboardSettingSavers.js'
import { useDashboardRestock } from './useDashboardRestock.js'
import { useDashboardExport } from './useDashboardExport.js'
import { useDashboardAvailabilityCount } from './useDashboardAvailabilityCount.js'

export function useAdminDashboardData() {
  const filterState = useDashboardFilterState()
  const overview = useDashboardOverviewState({
    timePeriod: filterState.timePeriod,
    appliedCustomStart: filterState.appliedCustomStart,
    appliedCustomEnd: filterState.appliedCustomEnd,
    refreshKey: filterState.refreshKey,
  })

  const { setDashboardError, ...overviewState } = overview
  const settings = useDashboardSettingSavers({
    shippingFeeInput: overview.shippingFeeInput,
    codFeeInput: overview.codFeeInput,
    phoneInput: overview.phoneInput,
    freeShippingThresholdInput: overview.freeShippingThresholdInput,
    freeShippingActiveInput: overview.freeShippingActiveInput,
    walletNumberInput: overview.walletNumberInput,
    instapayAddressInput: overview.instapayAddressInput,
    instapayPhoneInput: overview.instapayPhoneInput,
    minStockLevelInput: overview.minStockLevelInput,
    setDashboardError,
    onSettingsRefresh: () => filterState.setRefreshKey((k) => k + 1),
  })
  const restock = useDashboardRestock(filterState.setRefreshKey)
  const exportApi = useDashboardExport({
    timePeriod: filterState.timePeriod,
    appliedCustomStart: filterState.appliedCustomStart,
    appliedCustomEnd: filterState.appliedCustomEnd,
  })
  const newAvailabilityRequests = useDashboardAvailabilityCount()

  return {
    ...filterState,
    ...overviewState,
    ...settings,
    ...restock,
    ...exportApi,
    newAvailabilityRequests,
  }
}
