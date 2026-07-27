import { useEffect, useState } from 'react'
import { dashboardOverview, exportDashboardToExcel } from '../../../../services/dashboardService.js'
import { supabase } from '../../../../lib/supabaseClient.js'
import { fetchNewAvailabilityRequestCount, subscribeToAvailabilityRequests } from '../../../../services/productAvailabilityService.js'
import { defaultMetrics } from '../constants.jsx'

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

  useEffect(() => {
    let isMounted = true
    setIsLoading(true)

    async function loadDashboard() {
      try {
        const overview = await dashboardOverview(timePeriod, appliedCustomStart, appliedCustomEnd)

        if (isMounted) {
          setMetrics(overview.metrics)
          setChartData(overview.chartData || [])
          setSpotlightProducts(overview.spotlightProducts)
        }

        const { data: shippingData } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'shipping_fee')
          .maybeSingle()

        if (isMounted && shippingData) {
          setShippingFeeInput(shippingData.value)
        }

        const { data: codData } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'cod_fee')
          .maybeSingle()

        if (isMounted && codData) {
          setCodFeeInput(codData.value)
        }

        const { data: phoneData } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'customer_service_phone')
          .maybeSingle()

        if (isMounted && phoneData) {
          setPhoneInput(phoneData.value)
        }

        const { data: thresholdData } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'free_shipping_threshold')
          .maybeSingle()

        if (isMounted && thresholdData) {
          setFreeShippingThresholdInput(thresholdData.value)
        }

        const { data: activeData } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'free_shipping_active')
          .maybeSingle()

        if (isMounted) {
          setFreeShippingActiveInput(activeData?.value !== 'false' ? 'true' : 'false')
        }

        const { data: walletData } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'payment_wallet_number')
          .maybeSingle()

        if (isMounted && walletData) {
          setWalletNumberInput(walletData.value)
        }

        const { data: instapayAddrData } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'payment_instapay_address')
          .maybeSingle()

        if (isMounted && instapayAddrData) {
          setInstapayAddressInput(instapayAddrData.value)
        }

        const { data: instapayPhoneData } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'payment_instapay_phone')
          .maybeSingle()

        if (isMounted && instapayPhoneData) {
          setInstapayPhoneInput(instapayPhoneData.value)
        }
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
    return () => { supabase.removeChannel(channel) }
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

  const handleSaveShippingFee = async () => {
    setIsSavingFee(true)
    setDashboardError('')
    try {
      const { error } = await supabase
        .from('settings')
        .upsert({ key: 'shipping_fee', value: shippingFeeInput })

      if (error) throw error
      alert('تم حفظ تكلفة الشحن بنجاح.')
    } catch (err) {
      console.error(err)
      setDashboardError('تعذر حفظ تكلفة الشحن: ' + err.message)
    } finally {
      setIsSavingFee(false)
    }
  }

  const handleSaveCodFee = async () => {
    setIsSavingCodFee(true)
    setDashboardError('')
    try {
      const { error } = await supabase
        .from('settings')
        .upsert({ key: 'cod_fee', value: codFeeInput })

      if (error) throw error
      alert('تم حفظ رسوم الدفع عند الاستلام بنجاح.')
    } catch (err) {
      console.error(err)
      setDashboardError('تعذر حفظ رسوم الدفع عند الاستلام: ' + err.message)
    } finally {
      setIsSavingCodFee(false)
    }
  }

  const handleSavePhone = async () => {
    setIsSavingPhone(true)
    setDashboardError('')
    try {
      const { error } = await supabase
        .from('settings')
        .upsert({ key: 'customer_service_phone', value: phoneInput })

      if (error) throw error
      alert('تم حفظ رقم خدمة العملاء بنجاح.')
    } catch (err) {
      console.error(err)
      setDashboardError('تعذر حفظ رقم خدمة العملاء: ' + err.message)
    } finally {
      setIsSavingPhone(false)
    }
  }

  const handleSaveFreeShippingSettings = async () => {
    setIsSavingThreshold(true)
    setDashboardError('')
    try {
      const { error: activeError } = await supabase
        .from('settings')
        .upsert({ key: 'free_shipping_active', value: freeShippingActiveInput })

      if (activeError) throw activeError

      const { error: thresholdError } = await supabase
        .from('settings')
        .upsert({ key: 'free_shipping_threshold', value: freeShippingThresholdInput })

      if (thresholdError) throw thresholdError

      alert('تم حفظ إعدادات الشحن المجاني بنجاح.')
    } catch (err) {
      console.error(err)
      setDashboardError('تعذر حفظ إعدادات الشحن المجاني: ' + err.message)
    } finally {
      setIsSavingThreshold(false)
    }
  }

  const handleSaveWalletNumber = async () => {
    setIsSavingWallet(true)
    setDashboardError('')
    try {
      const { error } = await supabase
        .from('settings')
        .upsert({ key: 'payment_wallet_number', value: walletNumberInput })

      if (error) throw error
      alert('تم حفظ أرقام المحافظ بنجاح.')
    } catch (err) {
      console.error(err)
      setDashboardError('تعذر حفظ أرقام المحافظ: ' + err.message)
    } finally {
      setIsSavingWallet(false)
    }
  }

  const handleSaveInstapay = async () => {
    setIsSavingInstapay(true)
    setDashboardError('')
    try {
      const { error: errAddr } = await supabase
        .from('settings')
        .upsert({ key: 'payment_instapay_address', value: instapayAddressInput })

      if (errAddr) throw errAddr

      const { error: errPhone } = await supabase
        .from('settings')
        .upsert({ key: 'payment_instapay_phone', value: instapayPhoneInput })

      if (errPhone) throw errPhone

      alert('تم حفظ بيانات إنستا باي بنجاح.')
    } catch (err) {
      console.error(err)
      setDashboardError('تعذر حفظ بيانات إنستا باي: ' + err.message)
    } finally {
      setIsSavingInstapay(false)
    }
  }

  const handleSaveStock = async () => {
    if (!selectedRestockProduct) return
    setIsUpdatingStock(true)
    setStockError('')
    try {
      const newQty = selectedRestockProduct.quantity + Number(restockAmount)
      const { error } = await supabase
        .from('products')
        .update({ quantity: newQty, updated_at: new Date().toISOString() })
        .eq('id', selectedRestockProduct.id)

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
