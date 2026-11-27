import { dashboardOverview, fetchDashboardSettings } from '../services/dashboardService.js'
import {
  applySettingsInputOverrides,
  readSettingsInputOverrides,
  SETTINGS_KEYS,
  toSettingsMap,
} from './dashboardSettings.js'

// Loads the overview + store settings together, bails out when the component has
// unmounted, then pushes the data and the present settings keys into state.
export async function loadDashboardData({ timePeriod, appliedCustomStart, appliedCustomEnd, isActive, setters }) {
  try {
    const [overview, settingsResult] = await Promise.all([
      dashboardOverview(timePeriod, appliedCustomStart, appliedCustomEnd),
      fetchDashboardSettings(SETTINGS_KEYS),
    ])

    if (settingsResult.error) {
      throw settingsResult.error
    }

    if (!isActive()) return

    setters.setMetrics(overview.metrics)
    setters.setChartData(overview.chartData || [])
    setters.setSpotlightProducts(overview.spotlightProducts)
    setters.setAllActivities(overview.allActivities || [])
    setters.setActivitiesPage(0)

    const settingsInputs = readSettingsInputOverrides(toSettingsMap(settingsResult.data))

    applySettingsInputOverrides(settingsInputs, {
      shipping_fee: setters.setShippingFeeInput,
      cod_fee: setters.setCodFeeInput,
      customer_service_phone: setters.setPhoneInput,
      free_shipping_threshold: setters.setFreeShippingThresholdInput,
      free_shipping_active: setters.setFreeShippingActiveInput,
      payment_wallet_number: setters.setWalletNumberInput,
      payment_instapay_address: setters.setInstapayAddressInput,
      payment_instapay_phone: setters.setInstapayPhoneInput,
      min_stock_level: setters.setMinStockLevelInput,
    })
  } catch (dashboardLoadError) {
    if (isActive()) {
      setters.setDashboardError(dashboardLoadError.message || 'تعذر تحميل بيانات لوحة القيادة من Supabase.')
    }
  } finally {
    if (isActive()) {
      setters.setIsLoading(false)
    }
  }
}
