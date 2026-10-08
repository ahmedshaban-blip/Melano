import { useEffect, useState } from 'react'
import { dashboardOverview, exportDashboardToExcel, fetchDashboardSettings, upsertDashboardSetting, updateDashboardStock } from '../services/dashboardService.js'
import { fetchNewAvailabilityRequestCount, removeAvailabilityRequestChannel, subscribeToAvailabilityRequests } from '../../../availability/index.js'
import { defaultMetrics } from '../constants.js'
import { paginateActivities } from './activitiesPagination.js'
import { createFilterParams, hasFilterParamsChanged } from './dashboardFilters.js'
import { applySettingsInputOverrides, readSettingsInputOverrides, SETTINGS_KEYS, toSettingsMap } from './dashboardSettings.js'
import { createSettingSaver } from './settingSaver.js'

export function useAdminDashboardData() {
  const [timePeriod, setTimePeriod] = useState('all')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [appliedCustomStart, setAppliedCustomStart] = useState(null)
  const [appliedCustomEnd, setAppliedCustomEnd] = useState(null)

  const [metrics, setMetrics] = useState(defaultMetrics)
  const [chartData, setChartData] = useState([])
  const [spotlightProducts, setSpotlightProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  const [shippingFeeInput, setShippingFeeInput] = useState('50')
  const [isSavingFee, setIsSavingFee] = useState(false)
  const [codFeeInput, setCodFeeInput] = useState('15')
  const [isSavingCodFee, setIsSavingCodFee] = useState(false)
  const [phoneInput, setPhoneInput] = useState('01013857887')
  const [isSavingPhone, setIsSavingPhone] = useState(false)

  const [freeShippingThresholdInput, setFreeShippingThresholdInput] = useState('250')
  const [freeShippingActiveInput, setFreeShippingActiveInput] = useState('true')
  const [isSavingThreshold, setIsSavingThreshold] = useState(false)

  const [walletNumberInput, setWalletNumberInput] = useState('01013857887')
  const [isSavingWallet, setIsSavingWallet] = useState(false)

  const [instapayAddressInput, setInstapayAddressInput] = useState('')
  const [instapayPhoneInput, setInstapayPhoneInput] = useState('')
  const [isSavingInstapay, setIsSavingInstapay] = useState(false)

  const [isExporting, setIsExporting] = useState(false)
  const [selectedRestockProduct, setSelectedRestockProduct] = useState(null)
  const [restockAmount, setRestockAmount] = useState(10)
  const [isUpdatingStock, setIsUpdatingStock] = useState(false)
  const [stockError, setStockError] = useState('')

  const [refreshKey, setRefreshKey] = useState(0)
  const [newAvailabilityRequests, setNewAvailabilityRequests] = useState(0)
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

    async function loadDashboard() {
      try {
        const [overview, settingsResult] = await Promise.all([
          dashboardOverview(timePeriod, appliedCustomStart, appliedCustomEnd),
          fetchDashboardSettings(SETTINGS_KEYS),
        ])

        if (settingsResult.error) {
          throw settingsResult.error
        }

        if (!isMounted) return

        setMetrics(overview.metrics)
        setChartData(overview.chartData || [])
        setSpotlightProducts(overview.spotlightProducts)
        setAllActivities(overview.allActivities || [])
        setActivitiesPage(0)

        const settingsInputs = readSettingsInputOverrides(toSettingsMap(settingsResult.data))

        applySettingsInputOverrides(settingsInputs, {
          shipping_fee: setShippingFeeInput,
          cod_fee: setCodFeeInput,
          customer_service_phone: setPhoneInput,
          free_shipping_threshold: setFreeShippingThresholdInput,
          free_shipping_active: setFreeShippingActiveInput,
          payment_wallet_number: setWalletNumberInput,
          payment_instapay_address: setInstapayAddressInput,
          payment_instapay_phone: setInstapayPhoneInput,
        })
      } catch (dashboardLoadError) {
        if (isMounted) {
          setDashboardError(dashboardLoadError.message || 'تعذر تحميل بيانات لوحة القيادة من Supabase.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      isMounted = false
    }
  }, [timePeriod, appliedCustomStart, appliedCustomEnd, refreshKey])

  useEffect(() => {
    const refreshCount = () => fetchNewAvailabilityRequestCount().then(setNewAvailabilityRequests).catch(() => { })
    refreshCount()
    const channel = subscribeToAvailabilityRequests(refreshCount)
    return () => { removeAvailabilityRequestChannel(channel) }
  }, [])

  const handleExport = async () => {
    setIsExporting(true)
    try {
      await exportDashboardToExcel(timePeriod, appliedCustomStart, appliedCustomEnd)
    } catch (err) {
      console.error(err)
      alert('حدث خطأ أثناء تصدير البيانات.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleSaveShippingFee = createSettingSaver({
    steps: [() => upsertDashboardSetting('shipping_fee', shippingFeeInput)],
    successMessage: 'تم حفظ تكلفة الشحن بنجاح.',
    errorPrefix: 'تعذر حفظ تكلفة الشحن: ',
    setSaving: setIsSavingFee,
    setError: setDashboardError,
  })

  const handleSaveCodFee = createSettingSaver({
    steps: [() => upsertDashboardSetting('cod_fee', codFeeInput)],
    successMessage: 'تم حفظ رسوم الدفع عند الاستلام بنجاح.',
    errorPrefix: 'تعذر حفظ رسوم الدفع عند الاستلام: ',
    setSaving: setIsSavingCodFee,
    setError: setDashboardError,
  })

  const handleSavePhone = createSettingSaver({
    steps: [() => upsertDashboardSetting('customer_service_phone', phoneInput)],
    successMessage: 'تم حفظ رقم خدمة العملاء بنجاح.',
    errorPrefix: 'تعذر حفظ رقم خدمة العملاء: ',
    setSaving: setIsSavingPhone,
    setError: setDashboardError,
  })

  const handleSaveFreeShippingSettings = createSettingSaver({
    steps: [
      () => upsertDashboardSetting('free_shipping_active', freeShippingActiveInput),
      () => upsertDashboardSetting('free_shipping_threshold', freeShippingThresholdInput),
    ],
    successMessage: 'تم حفظ إعدادات الشحن المجاني بنجاح.',
    errorPrefix: 'تعذر حفظ إعدادات الشحن المجاني: ',
    setSaving: setIsSavingThreshold,
    setError: setDashboardError,
  })

  const handleSaveWalletNumber = createSettingSaver({
    steps: [() => upsertDashboardSetting('payment_wallet_number', walletNumberInput)],
    successMessage: 'تم حفظ أرقام المحافظ بنجاح.',
    errorPrefix: 'تعذر حفظ أرقام المحافظ: ',
    setSaving: setIsSavingWallet,
    setError: setDashboardError,
  })

  const handleSaveInstapay = createSettingSaver({
    steps: [
      () => upsertDashboardSetting('payment_instapay_address', instapayAddressInput),
      () => upsertDashboardSetting('payment_instapay_phone', instapayPhoneInput),
    ],
    successMessage: 'تم حفظ بيانات إنستا باي بنجاح.',
    errorPrefix: 'تعذر حفظ بيانات إنستا باي: ',
    setSaving: setIsSavingInstapay,
    setError: setDashboardError,
  })

  const handleSaveStock = async () => {
    if (!selectedRestockProduct) return
    setIsUpdatingStock(true)
    setStockError('')
    try {
      const newQty = selectedRestockProduct.quantity + Number(restockAmount)
      const { error } = await updateDashboardStock(selectedRestockProduct.id, newQty)

      if (error) throw error

      alert('تم تحديث كمية المخزون بنجاح.')
      setRefreshKey(prev => prev + 1)
      setSelectedRestockProduct(null)
    } catch (err) {
      console.error(err)
      setStockError('تعذر تحديث كمية المخزون: ' + err.message)
    } finally {
      setIsUpdatingStock(false)
    }
  }

  const { activities, activitiesHasMore, activitiesTotalCount } = paginateActivities(
    allActivities,
    activitiesPage,
    activitiesPageSize,
  )

  return {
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
    metrics,
    chartData,
    spotlightProducts,
    activities,
    allActivities,
    activitiesPage,
    setActivitiesPage,
    activitiesPageSize,
    setActivitiesPageSize,
    activitiesHasMore,
    activitiesTotalCount,
    isLoading,
    dashboardError,
    shippingFeeInput,
    setShippingFeeInput,
    isSavingFee,
    codFeeInput,
    setCodFeeInput,
    isSavingCodFee,
    phoneInput,
    setPhoneInput,
    isSavingPhone,
    freeShippingThresholdInput,
    setFreeShippingThresholdInput,
    freeShippingActiveInput,
    setFreeShippingActiveInput,
    isSavingThreshold,
    walletNumberInput,
    setWalletNumberInput,
    isSavingWallet,
    instapayAddressInput,
    setInstapayAddressInput,
    instapayPhoneInput,
    setInstapayPhoneInput,
    isSavingInstapay,
    isExporting,
    selectedRestockProduct,
    setSelectedRestockProduct,
    restockAmount,
    setRestockAmount,
    isUpdatingStock,
    stockError,
    newAvailabilityRequests,
    setRefreshKey,
    handleExport,
    handleSaveShippingFee,
    handleSaveCodFee,
    handleSavePhone,
    handleSaveFreeShippingSettings,
    handleSaveWalletNumber,
    handleSaveInstapay,
    handleSaveStock,
  }
}
