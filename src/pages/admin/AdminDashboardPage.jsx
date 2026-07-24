import { Link, useNavigate } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { useEffect, useState } from 'react'
import { useSeo } from '../../hooks/useSeo.js'
import { dashboardOverview, trendLabel, exportDashboardToExcel } from '../../services/dashboardService.js'
import { formatCurrency } from '../../services/productService.js'
import { supabase } from '../../lib/supabaseClient.js'
import { useAdminRealtime } from '../../context/adminRealtimeContext.js'
import { orderFromRow, orderStatusLabels, updateOrderStatus } from '../../services/orderService.js'
import { fetchNewAvailabilityRequestCount, subscribeToAvailabilityRequests } from '../../services/productAvailabilityService.js'


const defaultMetrics = {
  totalSales: 0,
  totalOrders: 0,
  totalCustomers: 0,
  pendingOrders: 0,
  activeProducts: 0,
  draftProducts: 0,
  lowStockProducts: 0,
  inventoryValue: 0,
  bestSellerName: 'لا يوجد',
  bestSellerFooter: 'لا توجد مبيعات بعد',
  trends: {
    sales: { value: 0, direction: 'flat', currentValue: 0, previousValue: 0 },
    orders: { value: 0, direction: 'flat', currentValue: 0, previousValue: 0 },
    customers: { value: 0, direction: 'flat', currentValue: 0, previousValue: 0 },
  },
}

function formatArabicDate(dateStr) {
  if (!dateStr) return ''
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(dateStr))
  } catch {
    return dateStr
  }
}

function formatPreciseArabicDate(dateInput) {
  if (!dateInput) return 'الآن'

  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(dateInput))
  } catch {
    return String(dateInput)
  }
}

function TrendIndicator({ trend }) {
  const icon = trend.direction === 'down' ? 'arrow_downward' : trend.direction === 'up' ? 'arrow_upward' : 'remove'
  const color = trend.direction === 'down' ? 'var(--color-error)' : undefined

  return (
    <span className="trend-indicator" style={color ? { color } : undefined}>
      {trendLabel(trend)} <span className="material-symbols-outlined text-[16px] mr-1">{icon}</span>
    </span>
  )
}

export default function AdminDashboardPage() {
  useSeo({
    title: 'لوحة التحكم للمشرف',
    noindex: true,
  })
  const navigate = useNavigate()
  const {
    realtimeNotifications,
    isRealtimeConnected,
    audioNotice,
    unreadCount,
    markAsRead,
    markAllAsRead,
    isAudioBlocked,
    unlockAudio,
  } = useAdminRealtime()

  const allActivities = realtimeNotifications
  const activityEvents = realtimeNotifications

  const [timePeriod, setTimePeriod] = useState('all')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [appliedCustomStart, setAppliedCustomStart] = useState(null)
  const [appliedCustomEnd, setAppliedCustomEnd] = useState(null)
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)

  const [metrics, setMetrics] = useState(defaultMetrics)
  const [chartData, setChartData] = useState([])
  const [isActivityDrawerOpen, setIsActivityDrawerOpen] = useState(false)
  const [hoveredPoint, setHoveredPoint] = useState(null)
  const [activityFilter, setActivityFilter] = useState('all')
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
  const [selectedActivityOrder, setSelectedActivityOrder] = useState(null)
  const [isOrderModalLoading, setIsOrderModalLoading] = useState(false)
  const [orderModalError, setOrderModalError] = useState('')
  const [isUpdatingModalOrderStatus, setIsUpdatingModalOrderStatus] = useState(false)
  const [associatedNotificationId, setAssociatedNotificationId] = useState(null)
  const [newAvailabilityRequests, setNewAvailabilityRequests] = useState(0)


  useEffect(() => {
    let isMounted = true
    // eslint-disable-next-line react-hooks/set-state-in-effect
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

  const handleActivityClick = async (event) => {
    if (!event.id.startsWith('order-')) return

    const orderId = event.id.substring(6) // Remove 'order-' prefix
    setSelectedActivityOrder(null)
    setIsOrderModalLoading(true)
    setOrderModalError('')
    setAssociatedNotificationId(event.id)

    // Automatically mark notification as read
    if (!event.isRead) {
      markAsRead(event.id)
    }

    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, customers(*), order_items(*)')
        .eq('id', orderId)
        .single()

      if (error) throw error
      if (!data) throw new Error('الطلب غير موجود في قاعدة البيانات.')

      // Format order using orderFromRow
      const formatted = orderFromRow(data)

      // Calculate fees and payment method mathematically
      const itemsSubtotal = data.order_items
        ? data.order_items.reduce((sum, item) => sum + Number(item?.unit_price || 0) * (item?.quantity || 0), 0)
        : Number(data.total_amount || 0)
      const diff = Number(data.total_amount || 0) - itemsSubtotal

      const dbShippingFee = Number(shippingFeeInput || 50)
      const dbCodFee = Number(codFeeInput || 15)

      let resolvedShippingFee = 0
      let resolvedCodFee = 0
      let resolvedPaymentMethod = 'wallet'

      if (diff > 0) {
        if (Math.abs(diff - dbCodFee) < 0.01) {
          resolvedShippingFee = 0
          resolvedCodFee = dbCodFee
          resolvedPaymentMethod = 'cash'
        } else if (Math.abs(diff - dbShippingFee) < 0.01) {
          resolvedShippingFee = dbShippingFee
          resolvedCodFee = 0
          resolvedPaymentMethod = 'wallet'
        } else if (Math.abs(diff - (dbShippingFee + dbCodFee)) < 0.01) {
          resolvedShippingFee = dbShippingFee
          resolvedCodFee = dbCodFee
          resolvedPaymentMethod = 'cash'
        } else {
          if (diff >= dbShippingFee) {
            resolvedShippingFee = dbShippingFee
            resolvedCodFee = diff - dbShippingFee
            resolvedPaymentMethod = resolvedCodFee > 0 ? 'cash' : 'wallet'
          } else {
            resolvedShippingFee = 0
            resolvedCodFee = diff
            resolvedPaymentMethod = 'cash'
          }
        }
      }

      formatted.resolvedShippingFee = resolvedShippingFee
      formatted.resolvedCodFee = resolvedCodFee
      formatted.paymentMethod = resolvedPaymentMethod

      setSelectedActivityOrder(formatted)
    } catch (err) {
      console.error('Failed to fetch order details for activity:', err)
      setOrderModalError(err.message || 'تعذر تحميل تفاصيل الطلب.')
    } finally {
      setIsOrderModalLoading(false)
    }
  }

  const handleModalStatusChanged = async (orderId, newStatus) => {
    if (!selectedActivityOrder) return
    setIsUpdatingModalOrderStatus(true)
    try {
      await updateOrderStatus(orderId, newStatus)
      setSelectedActivityOrder(prev => prev ? { ...prev, status: newStatus } : null)
      setRefreshKey(prev => prev + 1)
    } catch (err) {
      console.error('Failed to update order status from modal:', err)
      alert(err.message || 'تعذر تحديث حالة الطلب.')
    } finally {
      setIsUpdatingModalOrderStatus(false)
    }
  }


  const periodChanged = (e) => {
    const val = e.target.value
    setTimePeriod(val)
    if (val !== 'custom') {
      setAppliedCustomStart(null)
      setAppliedCustomEnd(null)
    }
  }

  const getPeriodLabel = () => {
    if (timePeriod === 'all') return 'جميع الأوقات'
    if (timePeriod === '7-days') return 'آخر 7 أيام'
    if (timePeriod === '30-days') return 'آخر 30 يوماً'
    if (timePeriod === 'year') return 'السنة الحالية'
    if (timePeriod === 'custom' && appliedCustomStart) {
      if (appliedCustomEnd) {
        return `${formatArabicDate(appliedCustomStart)} - ${formatArabicDate(appliedCustomEnd)}`
      }
      return `منذ ${formatArabicDate(appliedCustomStart)}`
    }
    return 'تحديد الفترة'
  }

  // Coordinate calculations for the custom SVG revenue chart
  const chartWidth = 1000
  const chartHeight = 130
  const paddingY = 25

  const maxVal = chartData.length > 0 ? Math.max(...chartData.map(d => d.amount), 0) : 0

  const getX = (index) => {
    if (chartData.length <= 1) return chartWidth / 2
    return (index / (chartData.length - 1)) * chartWidth
  }

  const getY = (val) => {
    if (maxVal === 0) return chartHeight + paddingY
    return chartHeight + paddingY - (val / maxVal) * chartHeight
  }

  const chartPoints = chartData.map((d, i) => ({
    x: getX(i),
    y: getY(d.amount),
    label: d.label,
    shortLabel: d.shortLabel || d.label,
    amount: d.amount,
  }))

  const linePathStr = chartPoints.length > 0
    ? chartPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    : ''

  const areaPathStr = chartPoints.length > 0
    ? `${linePathStr} L ${chartPoints[chartPoints.length - 1].x} ${chartHeight + paddingY + 15} L ${chartPoints[0].x} ${chartHeight + paddingY + 15} Z`
    : ''

  // Filter activities for the sliding drawer
  const filteredActivities = allActivities.filter(event => {
    if (activityFilter === 'all') return true
    if (activityFilter === 'unread') return !event.isRead
    if (activityFilter === 'orders') return event.id.startsWith('order-')
    if (activityFilter === 'stock') return event.id.startsWith('stock-')
    if (activityFilter === 'products') return event.id.startsWith('product-')
    if (activityFilter === 'customers') return event.id.startsWith('customer-')
    return true
  })

  const unreadNotificationsCount = unreadCount

  const handleOpenActivityDrawer = () => {
    setIsActivityDrawerOpen(true)
  }

  // Build key X-axis labels
  const labelsToRender = []
  if (chartData.length > 0) {
    if (chartData.length <= 12) {
      chartData.forEach(d => labelsToRender.push(d.shortLabel || d.label))
    } else {
      const step = Math.floor(chartData.length / 5)
      for (let i = 0; i < chartData.length; i += step) {
        if (labelsToRender.length < 5) {
          labelsToRender.push(chartData[i].shortLabel || chartData[i].label)
        }
      }
      const lastLabel = chartData[chartData.length - 1].shortLabel || chartData[chartData.length - 1].label
      if (labelsToRender.length < 6 && !labelsToRender.includes(lastLabel)) {
        labelsToRender.push(lastLabel)
      }
    }
  }

  return (
    <>
      <AdminLayout>
      {/* Header section */}
      <header className="dashboard-header">
        <div>
          <h2>نظرة عامة</h2>
          <p className="font-body-md text-on-surface-variant">مقاييس الأداء لشركة ميلانو لمستحضرات التجميل الفاخرة.</p>
        </div>
        <div className="header-actions" style={{ position: 'relative' }}>
          <button
            type="button"
            className="dashboard-notification-trigger"
            onClick={handleOpenActivityDrawer}
            aria-label="فتح سجل الأنشطة والإشعارات"
          >
            <span className="dashboard-notification-trigger__icon material-symbols-outlined">notifications</span>
            <span className="dashboard-notification-trigger__copy">
              <strong>الإشعارات المباشرة</strong>
              <small>{isRealtimeConnected ? 'الاتصال المباشر يعمل الآن' : 'جاري تهيئة الاتصال المباشر'}</small>
            </span>
            <span className={`dashboard-notification-trigger__count ${unreadNotificationsCount > 0 ? 'has-unread' : ''}`}>
              {unreadNotificationsCount}
            </span>
          </button>
          <button
            className="date-badge"
            onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              background: 'var(--color-surface-container-low)',
              border: '1px solid rgba(208, 197, 175, 0.3)',
              padding: '8px 16px',
              borderRadius: 'var(--radius-lg)',
              color: 'var(--color-on-surface)',
              fontFamily: 'inherit',
              fontSize: 'inherit',
              fontWeight: '500'
            }}
          >
            <span className="material-symbols-outlined text-[20px]">calendar_today</span>
            <span>{getPeriodLabel()}</span>
            <span className="material-symbols-outlined text-[16px]" style={{ marginRight: '4px' }}>
              expand_more
            </span>
          </button>

          {isDatePickerOpen && (
            <>
              {/* Overlay Backdrop to close Popover */}
              <div
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 998,
                  background: 'transparent'
                }}
                onClick={() => setIsDatePickerOpen(false)}
              />

              {/* Popover container */}
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  marginTop: '8px',
                  backgroundColor: 'var(--color-surface-container-lowest)',
                  border: '1px solid rgba(208, 197, 175, 0.25)',
                  borderRadius: 'var(--radius-xl)',
                  boxShadow: 'var(--admin-shadow-luxury)',
                  padding: '20px',
                  zIndex: 999,
                  minWidth: '320px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px'
                }}
              >
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', color: 'var(--color-on-surface)' }}>تصفية حسب التاريخ</h4>

                {/* Presets Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    onClick={() => { setTimePeriod('all'); setAppliedCustomStart(null); setAppliedCustomEnd(null); setIsDatePickerOpen(false); }}
                    style={{
                      padding: '8px 12px',
                      background: timePeriod === 'all' ? 'var(--color-primary-container)' : 'transparent',
                      color: timePeriod === 'all' ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)',
                      border: '1px solid rgba(208, 197, 175, 0.2)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: timePeriod === 'all' ? '600' : 'normal'
                    }}
                  >
                    جميع الأوقات
                  </button>
                  <button
                    onClick={() => { setTimePeriod('7-days'); setAppliedCustomStart(null); setAppliedCustomEnd(null); setIsDatePickerOpen(false); }}
                    style={{
                      padding: '8px 12px',
                      background: timePeriod === '7-days' ? 'var(--color-primary-container)' : 'transparent',
                      color: timePeriod === '7-days' ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)',
                      border: '1px solid rgba(208, 197, 175, 0.2)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: timePeriod === '7-days' ? '600' : 'normal'
                    }}
                  >
                    آخر 7 أيام
                  </button>
                  <button
                    onClick={() => { setTimePeriod('30-days'); setAppliedCustomStart(null); setAppliedCustomEnd(null); setIsDatePickerOpen(false); }}
                    style={{
                      padding: '8px 12px',
                      background: timePeriod === '30-days' ? 'var(--color-primary-container)' : 'transparent',
                      color: timePeriod === '30-days' ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)',
                      border: '1px solid rgba(208, 197, 175, 0.2)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: timePeriod === '30-days' ? '600' : 'normal'
                    }}
                  >
                    آخر 30 يوماً
                  </button>
                  <button
                    onClick={() => { setTimePeriod('year'); setAppliedCustomStart(null); setAppliedCustomEnd(null); setIsDatePickerOpen(false); }}
                    style={{
                      padding: '8px 12px',
                      background: timePeriod === 'year' ? 'var(--color-primary-container)' : 'transparent',
                      color: timePeriod === 'year' ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)',
                      border: '1px solid rgba(208, 197, 175, 0.2)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: timePeriod === 'year' ? '600' : 'normal'
                    }}
                  >
                    السنة الحالية
                  </button>
                </div>

                {/* Custom Date Form */}
                <div style={{ borderTop: '1px solid rgba(208, 197, 175, 0.15)', paddingTop: '16px' }}>
                  <p style={{ margin: '0 0 8px 0', fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)' }}>أو اختر فترة مخصصة:</p>
                  <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '12px' }}>من:</span>
                      <input
                        type="date"
                        value={customStart}
                        onChange={(e) => setCustomStart(e.target.value)}
                        style={{
                          padding: '6px 12px',
                          border: '1px solid var(--color-outline-variant)',
                          borderRadius: 'var(--radius-md)',
                          fontSize: '12px',
                          fontFamily: 'inherit',
                          background: 'var(--color-surface-container-lowest)',
                          color: 'var(--color-on-surface)'
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '12px' }}>إلى:</span>
                      <input
                        type="date"
                        value={customEnd}
                        onChange={(e) => setCustomEnd(e.target.value)}
                        style={{
                          padding: '6px 12px',
                          border: '1px solid var(--color-outline-variant)',
                          borderRadius: 'var(--radius-md)',
                          fontSize: '12px',
                          fontFamily: 'inherit',
                          background: 'var(--color-surface-container-lowest)',
                          color: 'var(--color-on-surface)'
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Popover Action Buttons */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  <button
                    onClick={() => {
                      if (!customStart) {
                        alert('يرجى تحديد تاريخ البدء للفترة المخصصة.')
                        return
                      }
                      setTimePeriod('custom')
                      setAppliedCustomStart(customStart)
                      setAppliedCustomEnd(customEnd)
                      setIsDatePickerOpen(false)
                    }}
                    style={{
                      flex: 1,
                      padding: '8px 16px',
                      background: 'var(--color-primary)',
                      color: 'var(--color-on-primary)',
                      border: 'none',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                  >
                    تطبيق مخصص
                  </button>
                  <button
                    onClick={() => {
                      setCustomStart('')
                      setCustomEnd('')
                      setAppliedCustomStart(null)
                      setAppliedCustomEnd(null)
                      setTimePeriod('all')
                      setIsDatePickerOpen(false)
                    }}
                    style={{
                      padding: '8px 12px',
                      background: 'transparent',
                      color: 'var(--color-on-surface-variant)',
                      border: '1px solid var(--color-outline-variant)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    إعادة تعيين
                  </button>
                </div>
              </div>
            </>
          )}
          <button
            className="export-btn"
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? 'جاري التصدير...' : 'تصدير البيانات'}
          </button>
        </div>
      </header>

      {isAudioBlocked && (
        <div
          onClick={unlockAudio}
          style={{
            background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.12), rgba(212, 175, 55, 0.05))',
            border: '2px dashed var(--color-primary)',
            borderRadius: 'var(--radius-xl)',
            padding: '16px 24px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            direction: 'rtl',
            boxShadow: '0 8px 32px rgba(115, 92, 0, 0.06)',
            transition: 'all 0.3s ease',
            gap: '16px',
            flexWrap: 'wrap'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)'
            e.currentTarget.style.boxShadow = '0 12px 40px rgba(115, 92, 0, 0.1)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 8px 32px rgba(115, 92, 0, 0.06)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: '280px' }}>
            <div style={{
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              backgroundColor: 'rgba(212, 175, 55, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-primary)',
              flexShrink: 0
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '24px', animation: 'pulseAnim 2s infinite ease-in-out' }}>
                volume_off
              </span>
            </div>
            <div>
              <h4 style={{ margin: 0, fontSize: '15px', color: 'var(--color-on-surface)', fontWeight: 'bold', fontFamily: 'var(--font-heading)' }}>
                صوت التنبيهات معطل تلقائياً بواسطة المتصفح 🔊
              </h4>
              <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--color-on-surface-variant)', lineHeight: '1.5' }}>
                تمنع المتصفحات تشغيل الصوت تلقائياً لحين تفاعل المستخدم. انقر في أي مكان داخل هذا المربع لتنشيط واختبار الصوت فوراً للاستماع للتنبيهات الفورية والطلبات الجديدة.
              </p>
            </div>
          </div>
          <button style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-on-primary)',
            border: 'none',
            borderRadius: '999px',
            padding: '10px 24px',
            fontSize: '13px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 12px rgba(115, 92, 0, 0.15)',
            flexShrink: 0
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>volume_up</span>
            تفعيل وتجربة الصوت
          </button>
        </div>
      )}

      {dashboardError ? (
        <div className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
          {dashboardError}
        </div>
      ) : null}

      {/* Settings Management Panels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '24px' }}>
        {/* Shipping Fee Management Panel */}
        <section className="luxury-dashboard-card" style={{ padding: '20px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>مصاريف الشحن الافتراضية</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>تعديل تكلفة شحن الطلبات المطبقة في صفحة الدفع للعملاء.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input
              type="number"
              value={shippingFeeInput}
              onChange={(e) => setShippingFeeInput(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                width: '100px',
                textAlign: 'center',
                fontWeight: 'bold',
                background: 'var(--color-surface-container-lowest)',
                color: 'var(--color-on-surface)'
              }}
            />
            <span style={{ fontSize: 'var(--font-size-body-md)' }}>ج.م.</span>
            <button
              onClick={handleSaveShippingFee}
              disabled={isSavingFee}
              className="export-btn"
              style={{ minHeight: 'unset', padding: '8px 16px', margin: 0 }}
            >
              {isSavingFee ? 'جاري الحفظ...' : 'حفظ التعديل'}
            </button>
          </div>
        </section>

        {/* COD Fee Management Panel */}
        <section className="luxury-dashboard-card" style={{ padding: '20px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>رسوم الدفع عند الاستلام (COD)</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>تعديل الرسوم الإضافية المطبقة عند اختيار الدفع عند الاستلام.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input
              type="number"
              value={codFeeInput}
              onChange={(e) => setCodFeeInput(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                width: '100px',
                textAlign: 'center',
                fontWeight: 'bold',
                background: 'var(--color-surface-container-lowest)',
                color: 'var(--color-on-surface)'
              }}
            />
            <span style={{ fontSize: 'var(--font-size-body-md)' }}>ج.م.</span>
            <button
              onClick={handleSaveCodFee}
              disabled={isSavingCodFee}
              className="export-btn"
              style={{ minHeight: 'unset', padding: '8px 16px', margin: 0 }}
            >
              {isSavingCodFee ? 'جاري الحفظ...' : 'حفظ التعديل'}
            </button>
          </div>
        </section>

        {/* Customer Service Phone Management Panel */}
        <section className="luxury-dashboard-card" style={{ padding: '20px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>رقم خدمة العملاء (واتساب)</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>تعديل رقم واتساب خدمة العملاء المستخدم لتأكيد الطلبات والدفع.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input
              type="text"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                width: '130px',
                textAlign: 'center',
                fontWeight: 'bold',
                background: 'var(--color-surface-container-lowest)',
                color: 'var(--color-on-surface)',
                direction: 'ltr'
              }}
            />
            <button
              onClick={handleSavePhone}
              disabled={isSavingPhone}
              className="export-btn"
              style={{ minHeight: 'unset', padding: '8px 16px', margin: 0 }}
            >
              {isSavingPhone ? 'جاري الحفظ...' : 'حفظ التعديل'}
            </button>
          </div>
        </section>

        {/* Free Shipping Threshold Management Panel */}
        <section className="luxury-dashboard-card" style={{ padding: '20px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>الشحن المجاني</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>التحكم في تفعيل أو تعطيل الشحن المجاني، وتحديد الحد الأدنى المطلوب.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={freeShippingActiveInput}
              onChange={(e) => setFreeShippingActiveInput(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface-container-lowest)',
                color: 'var(--color-on-surface)',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              <option value="true">مفعّل</option>
              <option value="false">معطّل تماماً</option>
            </select>

            {freeShippingActiveInput === 'true' && (
              <>
                <input
                  type="number"
                  value={freeShippingThresholdInput}
                  onChange={(e) => setFreeShippingThresholdInput(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid var(--color-outline-variant)',
                    borderRadius: 'var(--radius-md)',
                    width: '100px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    background: 'var(--color-surface-container-lowest)',
                    color: 'var(--color-on-surface)'
                  }}
                />
                <span style={{ fontSize: 'var(--font-size-body-md)' }}>ج.م.</span>
              </>
            )}

            <button
              onClick={handleSaveFreeShippingSettings}
              disabled={isSavingThreshold}
              className="export-btn"
              style={{ minHeight: 'unset', padding: '8px 16px', margin: 0 }}
            >
              {isSavingThreshold ? 'جاري الحفظ...' : 'حفظ التعديلات'}
            </button>
          </div>
        </section>

        {/* Wallet Number Management Panel */}
        <section className="luxury-dashboard-card" style={{ padding: '20px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>أرقام المحافظ الإلكترونية كاش</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>أدخل رقم محفظة واحد أو أكثر مفصولة بفاصلة (مثال: 01013857887, 01222222222).</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="text"
              value={walletNumberInput}
              onChange={(e) => setWalletNumberInput(e.target.value)}
              placeholder="01013857887, 01222222222"
              style={{
                padding: '8px 12px',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                width: '280px',
                textAlign: 'right',
                fontWeight: 'bold',
                background: 'var(--color-surface-container-lowest)',
                color: 'var(--color-on-surface)',
                direction: 'ltr'
              }}
            />
            <button
              onClick={handleSaveWalletNumber}
              disabled={isSavingWallet}
              className="export-btn"
              style={{ minHeight: 'unset', padding: '8px 16px', margin: 0 }}
            >
              {isSavingWallet ? 'جاري الحفظ...' : 'حفظ التعديل'}
            </button>
          </div>
        </section>

        {/* InstaPay Management Panel */}
        <section className="luxury-dashboard-card" style={{ padding: '20px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ flex: 1, minWidth: '220px' }}>
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>بيانات إنستا باي (InstaPay)</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>أدخل عنوان إنستا باي (IPA) أو رقم الهاتف المرتبط أو كليهما (اختياري).</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '10px', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>عنوان إنستا باي (IPA)</span>
              <input
                type="text"
                value={instapayAddressInput}
                onChange={(e) => setInstapayAddressInput(e.target.value)}
                placeholder="name@instapay"
                style={{
                  padding: '8px 12px',
                  border: '1px solid var(--color-outline-variant)',
                  borderRadius: 'var(--radius-md)',
                  width: '150px',
                  textAlign: 'left',
                  background: 'var(--color-surface-container-lowest)',
                  color: 'var(--color-on-surface)',
                  direction: 'ltr'
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '10px', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>رقم هاتف إنستا باي</span>
              <input
                type="text"
                value={instapayPhoneInput}
                onChange={(e) => setInstapayPhoneInput(e.target.value)}
                placeholder="01013857887"
                style={{
                  padding: '8px 12px',
                  border: '1px solid var(--color-outline-variant)',
                  borderRadius: 'var(--radius-md)',
                  width: '120px',
                  textAlign: 'center',
                  background: 'var(--color-surface-container-lowest)',
                  color: 'var(--color-on-surface)',
                  direction: 'ltr'
                }}
              />
            </div>
            <button
              onClick={handleSaveInstapay}
              disabled={isSavingInstapay}
              className="export-btn"
              style={{ minHeight: 'unset', padding: '8px 16px', margin: '14px 0 0 0' }}
            >
              {isSavingInstapay ? 'جاري الحفظ...' : 'حفظ التعديل'}
            </button>
          </div>
        </section>
      </div>

      <section className="metrics-grid-container">
        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper sales-icon">
              <span className="material-symbols-outlined">payments</span>
            </div>
            <TrendIndicator trend={metrics.trends.sales} />
          </div>
          <p className="card-title">إجمالي المبيعات</p>
          <h3 className="card-value">{isLoading ? '...' : formatCurrency(metrics.totalSales)}</h3>
          <p className="card-footer-text">قيمة الطلبات المسجلة في قاعدة البيانات</p>
        </article>

        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper orders-icon">
              <span className="material-symbols-outlined">shopping_bag</span>
            </div>
            <TrendIndicator trend={metrics.trends.orders} />
          </div>
          <p className="card-title">إجمالي الطلبات</p>
          <h3 className="card-value">{isLoading ? '...' : metrics.totalOrders.toLocaleString()}</h3>
          <p className="card-footer-text">قيد المعالجة: {metrics.pendingOrders} طلباً</p>
        </article>

        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper customers-icon">
              <span className="material-symbols-outlined">person_celebrate</span>
            </div>
            <TrendIndicator trend={metrics.trends.customers} />
          </div>
          <p className="card-title">إجمالي العملاء</p>
          <h3 className="card-value">{isLoading ? '...' : metrics.totalCustomers.toLocaleString()}</h3>
          <p className="card-footer-text">عملاء مسجلون في الموقع</p>
        </article>

        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper best-icon">
              <span className="material-symbols-outlined">auto_awesome</span>
            </div>
            <span className="trend-indicator highlight-badge">الأكثر رواجاً</span>
          </div>
          <p className="card-title">الأكثر مبيعاً</p>
          <h3 className="card-value">{isLoading ? '...' : metrics.bestSellerName}</h3>
          <p className="card-footer-text">{metrics.bestSellerFooter}</p>
        </article>
      </section>

      <section className="metrics-grid-container">
        <article className="luxury-dashboard-card" style={{ padding: '20px' }}>
          <p className="card-title">المنتجات النشطة</p>
          <h3 className="card-value">{isLoading ? '...' : metrics.activeProducts}</h3>
          <p className="card-footer-text">مسودات: {metrics.draftProducts}</p>
        </article>
        <article className="luxury-dashboard-card" style={{ padding: '20px' }}>
          <p className="card-title">مخزون منخفض</p>
          <h3 className="card-value" style={{ color: 'var(--color-error)' }}>{isLoading ? '...' : metrics.lowStockProducts}</h3>
          <p className="card-footer-text">منتجات بكمية 10 أو أقل</p>
        </article>
        <article className="luxury-dashboard-card" style={{ padding: '20px' }}>
          <p className="card-title">قيمة المخزون</p>
          <h3 className="card-value">{isLoading ? '...' : formatCurrency(metrics.inventoryValue)}</h3>
          <p className="card-footer-text">السعر × الكمية لكل المنتجات</p>
        </article>
        <Link className="luxury-dashboard-card" style={{ padding: '20px', textDecoration: 'none' }} to="/admin/search-insights?tab=requests">
          <p className="card-title">طلبات الإبلاغ الجديدة</p>
          <h3 className="card-value">{newAvailabilityRequests}</h3>
          <p className="card-footer-text">عرض طلبات المنتجات غير المتوفرة</p>
        </Link>
      </section>

      {/* Charts and Feed Section */}
      <section className="dashboard-details-grid">
        {/* Sales Performance Chart */}
        <div className="revenue-chart-card-wrapper">
          <div className="chart-header">
            <h4>تحليل الإيرادات</h4>
            <select
              className="chart-select"
              value={timePeriod}
              onChange={periodChanged}
            >
              <option value="all">جميع الأوقات</option>
              <option value="7-days">آخر 7 أيام</option>
              <option value="30-days">آخر 30 يوماً</option>
              <option value="year">السنة الحالية</option>
              {timePeriod === 'custom' && (
                <option value="custom">فترة مخصصة</option>
              )}
            </select>
          </div>
          <div className="chart-canvas" style={{ position: 'relative' }}>
            <svg preserveAspectRatio="none" viewBox="0 0 1000 200" style={{ display: 'block', width: '100%', height: '100%' }}>
              {/* Grid Lines */}
              <line x1="0" y1="30" x2="1000" y2="30" stroke="rgba(208, 197, 175, 0.08)" strokeWidth="1" />
              <line x1="0" y1="100" x2="1000" y2="100" stroke="rgba(208, 197, 175, 0.08)" strokeWidth="1" />
              <line x1="0" y1="170" x2="1000" y2="170" stroke="rgba(208, 197, 175, 0.08)" strokeWidth="1" />

              {chartPoints.length > 0 && maxVal > 0 ? (
                <>
                  <path
                    d={areaPathStr}
                    fill="url(#chartGrad)"
                  />
                  <path
                    d={linePathStr}
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeWidth="3"
                  />
                  {chartPoints.map((p, idx) => (
                    <g key={idx}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={hoveredPoint && hoveredPoint.index === idx ? 6 : 4}
                        fill={hoveredPoint && hoveredPoint.index === idx ? "var(--color-surface-container-lowest)" : "var(--color-primary)"}
                        stroke="var(--color-primary)"
                        strokeWidth="2"
                        style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
                      />
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="20"
                        fill="transparent"
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => {
                          setHoveredPoint({
                            index: idx,
                            x: p.x,
                            y: p.y,
                            label: p.label,
                            amount: p.amount,
                          })
                        }}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    </g>
                  ))}
                </>
              ) : (
                <line x1="0" y1="170" x2="1000" y2="170" stroke="var(--color-primary)" strokeWidth="2" strokeDasharray="5,5" />
              )}
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
                </linearGradient>
              </defs>
            </svg>

            {maxVal === 0 && (
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                color: 'var(--color-on-surface-variant)',
                fontSize: '14px',
                fontWeight: '500',
                pointerEvents: 'none',
                direction: 'rtl'
              }}>
                لا توجد مبيعات مسجلة في هذه الفترة
              </div>
            )}

            {hoveredPoint && (
              <div
                className="chart-tooltip"
                style={{
                  position: 'absolute',
                  left: `${(hoveredPoint.x / 1000) * 100}%`,
                  top: `${(hoveredPoint.y / 200) * 100}%`,
                  transform: 'translate(-50%, -125%)',
                  backgroundColor: 'var(--color-surface-container-high)',
                  border: '1px solid var(--color-primary)',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--admin-shadow-luxury)',
                  zIndex: 10,
                  pointerEvents: 'none',
                  whiteSpace: 'nowrap',
                  direction: 'rtl'
                }}
              >
                <div style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>{hoveredPoint.label}</div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--color-primary)', marginTop: '2px' }}>
                  {formatCurrency(hoveredPoint.amount)}
                </div>
              </div>
            )}

            <div className="axis-labels" style={{ pointerEvents: 'none' }}>
              {labelsToRender.map((label, idx) => (
                <span key={idx}>{label}</span>
              ))}
            </div>
          </div>
          <div className="chart-legend" style={{ direction: 'rtl' }}>
            <div className="legend-item">
              <span className="dot" style={{ backgroundColor: 'var(--color-primary)' }}></span>
              <span>إجمالي المبيعات (ج.م.)</span>
            </div>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="live-activity-card-wrapper">
          <div className="live-activity-card-header" style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderBottom: '1px solid rgba(208, 197, 175, 0.15)', paddingBottom: '16px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className={`dashboard-live-pill ${isRealtimeConnected ? 'is-live' : 'is-pending'}`} style={{ padding: '6px 12px 7px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', lineHeight: '1' }}>
                  <span className="dashboard-live-pill__dot" style={{ margin: 0 }}></span>
                  <span style={{ display: 'inline-block', transform: 'translateY(-1px)' }}>
                    {isRealtimeConnected ? 'مراقبة مباشرة' : 'جاري الاتصال'}
                  </span>
                </span>
                <h4 style={{ margin: 0, fontSize: '18px', fontFamily: 'var(--font-heading)', fontWeight: '600' }}>النشاط المباشر</h4>
              </div>
              <span className={`live-badge ${unreadNotificationsCount > 0 ? 'has-unread' : ''}`} style={{
                fontSize: '11px',
                padding: '6px 12px 7px',
                borderRadius: '999px',
                fontWeight: '700',
                background: unreadNotificationsCount > 0 ? 'var(--color-primary)' : 'rgba(115, 92, 0, 0.08)',
                color: unreadNotificationsCount > 0 ? 'var(--color-on-primary)' : 'var(--color-primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: '1',
                transition: 'all 0.2s ease'
              }}>
                <span style={{ display: 'inline-block', transform: 'translateY(-1px)' }}>
                  {unreadNotificationsCount} غير مقروء
                </span>
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>
              <span
                onClick={unlockAudio}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  backgroundColor: isAudioBlocked ? 'rgba(212, 175, 55, 0.12)' : 'transparent',
                  color: isAudioBlocked ? 'var(--color-primary)' : 'inherit',
                  fontWeight: isAudioBlocked ? '600' : 'normal',
                  transition: 'all 0.2s ease',
                  border: isAudioBlocked ? '1px dashed rgba(212, 175, 55, 0.3)' : '1px solid transparent'
                }}
                title={isAudioBlocked ? "اضغط هنا لتفعيل واختبار صوت التنبيهات" : "صوت التنبيه مفعّل ونشط"}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '14px', animation: isAudioBlocked ? 'pulseAnim 2s infinite' : 'none' }}>
                  {isAudioBlocked ? 'volume_off' : 'volume_up'}
                </span>
                <span>{audioNotice}</span>
              </span>
              {realtimeNotifications.length > 0 && (
                <span style={{ fontSize: '10px', color: 'var(--color-primary)', fontWeight: '600' }}>
                  آخر تحديث: {realtimeNotifications[0].absoluteTime || 'الآن'}
                </span>
              )}
            </div>
          </div>

          <div className="timeline-feed">
            {activityEvents.length === 0 ? (
              <p className="text-on-surface-variant font-body-md" style={{ textAlign: 'center', padding: '24px 0' }}>لا يوجد نشاط لعرضه حالياً.</p>
            ) : null}
            {activityEvents.slice(0, 3).map((event) => (
              <div className={`timeline-item ${event.isNew ? 'is-new' : ''}`} key={event.id}>
                <div className="timeline-badge">
                  <span className={`badge-dot dot-${event.type}`}></span>
                  <span className="line"></span>
                </div>
                <div className="timeline-content">
                  <div className="timeline-content__headline-row">
                    <p className="item-title">{event.title}</p>
                    {event.isNew ? <span className="timeline-live-chip">جديد</span> : null}
                  </div>
                  <p className="item-desc">{event.desc}</p>
                  <div className="timeline-content__meta-row">
                    <p className="item-time">{event.time}</p>
                    {event.absoluteTime ? <p className="item-time item-time-absolute">{event.absoluteTime}</p> : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="view-all-btn" onClick={handleOpenActivityDrawer} style={{ marginTop: '16px' }}>
            عرض السجل الكامل
          </button>
        </div>
      </section>

      {/* Featured Products spotlight */}
      <section className="inventory-spotlight-section">
        <div className="spotlight-header">
          <h4>تسليط الضوء على المخزون</h4>
          <Link to="/admin/inventory" className="spotlight-link">
            إدارة المجموعة
          </Link>
        </div>
        <div className="spotlight-cards-grid">
          {!dashboardError && spotlightProducts.length === 0 ? (
            <p className="text-on-surface-variant font-body-md">لا توجد منتجات نشطة لعرضها حالياً.</p>
          ) : null}
          {spotlightProducts.map((prod) => (
            <article className="luxury-product-spotlight-card" key={prod.id}>
              <div className="image-container">
                <img
                  src={prod.imageUrl}
                  alt={prod.title}
                />
                <span className={`spotlight-stock-badge ${prod.statusClass}`}>{prod.status}</span>
              </div>
              <div className="card-body">
                <h5>{prod.title}</h5>
                <p className="product-price">{prod.price}</p>
                <div className="product-actions">
                  <button className="btn-edit" onClick={() => navigate(`/admin/inventory/${prod.id}/edit`)}>
                    تعديل المنتج
                  </button>
                  <button className="btn-restock" onClick={() => {
                    setSelectedRestockProduct(prod)
                    setRestockAmount(10)
                    setStockError('')
                  }}>
                    {prod.actionText}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Footer Info */}
      <footer className="admin-footer-copyright">
        <p>© 2026 ميلانو لمستحضرات التجميل الفاخرة. جميع الحقوق محفوظة.</p>
        {/* <div className="footer-links">
          <a href="#" onClick={(e) => { e.preventDefault(); alert('سياسة الخصوصية'); }}>سياسة الخصوصية</a>
          <a href="#" onClick={(e) => { e.preventDefault(); alert('بوابة الدعم'); }}>بوابة الدعم</a>
          <a href="#" onClick={(e) => { e.preventDefault(); alert('وثائق واجهة البرمجيات'); }}>وثائق واجهة البرمجيات</a>
        </div> */}
      </footer>
    </AdminLayout>

    {/* Quick Restock Drawer */}
      <div
        className={`product-drawer-overlay ${selectedRestockProduct ? 'show' : ''}`}
        onClick={() => setSelectedRestockProduct(null)}
      ></div>
      <div
        className={`product-drawer-container ${selectedRestockProduct ? 'show' : ''}`}
        style={{ maxWidth: '480px' }}
      >
        <div className="drawer-header">
          <h3>تحديث المخزون</h3>
          <button className="close-btn" onClick={() => setSelectedRestockProduct(null)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="drawer-body">
          {selectedRestockProduct && (
            <div>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px', backgroundColor: 'var(--color-surface-container-low)', padding: '16px', borderRadius: 'var(--radius-lg)' }}>
                <img
                  src={selectedRestockProduct.imageUrl}
                  alt={selectedRestockProduct.title}
                  style={{ width: '64px', height: '80px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
                />
                <div>
                  <h4 className="font-headline-xs" style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, color: 'var(--color-primary)' }}>{selectedRestockProduct.title}</h4>
                  <span className={`stock-status-badge ${selectedRestockProduct.statusClass}`} style={{ marginTop: '8px', display: 'inline-block' }}>{selectedRestockProduct.status}</span>
                </div>
              </div>

              <div className="drawer-detail-section" style={{ marginBottom: '24px' }}>
                <div className="drawer-detail-row">
                  <span className="detail-label">المخزون الحالي</span>
                  <span className="detail-val highlight-val">{selectedRestockProduct.quantity} قطعة</span>
                </div>
              </div>

              <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(208, 197, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
                تعديل كمية المخزون
              </h5>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>الكمية المضافة للمخزون</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', direction: 'ltr' }}>
                    <button
                      type="button"
                      onClick={() => setRestockAmount(prev => Math.max(1, prev - 1))}
                      style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface)', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={restockAmount}
                      onChange={(e) => setRestockAmount(Math.max(1, parseInt(e.target.value) || 0))}
                      style={{ flex: 1, height: '40px', border: '1px solid var(--color-outline-variant)', borderRadius: 'var(--radius-md)', textAlign: 'center', fontSize: '16px', fontWeight: 'bold' }}
                    />
                    <button
                      type="button"
                      onClick={() => setRestockAmount(prev => prev + 1)}
                      style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface)', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '8px', textAlign: 'right' }}>إضافة سريعة</label>
                  <div style={{ display: 'flex', gap: '8px', direction: 'rtl' }}>
                    {[5, 10, 20, 50, 100].map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setRestockAmount(amt)}
                        style={{
                          flex: 1,
                          padding: '8px 0',
                          border: restockAmount === amt ? '2px solid var(--color-primary)' : '1px solid var(--color-outline-variant)',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: restockAmount === amt ? 'var(--color-primary-container)' : 'var(--color-surface)',
                          color: restockAmount === amt ? 'var(--color-on-primary-container)' : 'var(--color-on-surface)',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '12px',
                          transition: 'all 0.2s'
                        }}
                      >
                        +{amt}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ backgroundColor: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)', padding: '12px 16px', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', fontWeight: 'bold', direction: 'rtl' }}>
                  <span>المخزون بعد الإضافة:</span>
                  <span style={{ fontSize: '16px', color: 'var(--color-primary)' }}>{selectedRestockProduct.quantity + restockAmount} قطعة</span>
                </div>

                {stockError && (
                  <div style={{ color: 'var(--color-error)', fontSize: '13px', textAlign: 'right' }}>
                    {stockError}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        <div className="drawer-footer" style={{ borderTop: '1px solid rgba(208, 197, 175, 0.25)' }}>
          <button className="cancel-btn" onClick={() => setSelectedRestockProduct(null)} disabled={isUpdatingStock}>
            إلغاء
          </button>
          <button className="submit-btn" onClick={handleSaveStock} disabled={isUpdatingStock || !selectedRestockProduct}>
            {isUpdatingStock ? 'جاري التحديث...' : 'تأكيد تحديث المخزون'}
          </button>
        </div>
      </div>

      {/* All Activities/Notifications Drawer */}
      <div
        className={`product-drawer-overlay ${isActivityDrawerOpen ? 'show' : ''}`}
        onClick={() => setIsActivityDrawerOpen(false)}
      ></div>
      <div
        className={`product-drawer-container ${isActivityDrawerOpen ? 'show' : ''}`}
        style={{ maxWidth: '520px' }}
      >
        <div className="drawer-header">
          <h3>سجل الأنشطة والإشعارات</h3>
          <button className="close-btn" onClick={() => setIsActivityDrawerOpen(false)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Filters */}
          <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid rgba(208, 197, 175, 0.15)', paddingBottom: '12px', direction: 'rtl', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'الكل' },
              { id: 'unread', label: 'غير المقروءة', badge: unreadCount },
              { id: 'orders', label: 'الطلبات' },
              { id: 'customers', label: 'العملاء' },
              { id: 'stock', label: 'المخزون' },
              { id: 'products', label: 'المنتجات' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setActivityFilter(f.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: activityFilter === f.id ? '1px solid var(--color-primary)' : '1px solid var(--color-outline-variant)',
                  backgroundColor: activityFilter === f.id ? 'var(--color-primary)' : 'transparent',
                  color: activityFilter === f.id ? 'var(--color-on-primary)' : 'var(--color-on-surface)',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600',
                  transition: 'all 0.2s',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>{f.label}</span>
                {f.badge !== undefined && f.badge > 0 && (
                  <span style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    backgroundColor: activityFilter === f.id ? 'var(--color-on-primary)' : 'var(--color-primary)',
                    color: activityFilter === f.id ? 'var(--color-primary)' : 'var(--color-on-primary)',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: '1'
                  }}>
                    <span style={{ display: 'inline-block', transform: 'translateY(-0.5px)' }}>{f.badge}</span>
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Action Row */}
          {filteredActivities.some(event => !event.isRead) && (
            <div style={{ display: 'flex', justifyContent: 'flex-start', paddingBottom: '4px', direction: 'rtl' }}>
              <button
                onClick={() => {
                  const unreadIds = filteredActivities
                    .filter(event => !event.isRead)
                    .map(event => event.id)
                  markAllAsRead(unreadIds)
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--color-primary)',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  borderRadius: 'var(--radius-sm)',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(115, 92, 0, 0.05)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>done_all</span>
                تعليم الكل كمقروء
              </button>
            </div>
          )}

          {/* Activities List */}
          <div className="timeline-feed" style={{ direction: 'rtl', overflowY: 'auto', flex: 1, paddingLeft: '8px' }}>
            {filteredActivities.length === 0 ? (
              <p className="text-on-surface-variant font-body-md" style={{ textAlign: 'center', marginTop: '32px' }}>لا توجد أنشطة مطابقة للتصفية.</p>
            ) : null}
            {filteredActivities.map((event) => {
              const isUnread = !event.isRead
              const isOrder = event.id.startsWith('order-')
              return (
                <div
                  className={`timeline-item ${event.isNew ? 'is-new' : ''}`}
                  key={event.id}
                  onClick={() => isOrder && handleActivityClick(event)}
                  style={{
                    marginBottom: '20px',
                    position: 'relative',
                    transition: 'all 0.3s ease',
                    cursor: isOrder ? 'pointer' : 'default',
                    ...(isUnread && {
                      background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.1), rgba(255, 255, 255, 0.95))',
                      boxShadow: '0 8px 24px rgba(115, 92, 0, 0.05)',
                      border: '1px solid rgba(212, 175, 55, 0.2)',
                      borderRadius: '16px',
                      padding: '12px 16px'
                    })
                  }}
                  onMouseEnter={(e) => {
                    if (isOrder) {
                      e.currentTarget.style.transform = 'translateY(-2px)'
                      e.currentTarget.style.boxShadow = '0 12px 30px rgba(115, 92, 0, 0.08)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (isOrder) {
                      e.currentTarget.style.transform = 'none'
                      e.currentTarget.style.boxShadow = isUnread ? '0 8px 24px rgba(115, 92, 0, 0.05)' : 'none'
                    }
                  }}
                >
                  <div className="timeline-badge" style={{ marginTop: '6px' }}>
                    <span className={`badge-dot dot-${event.type}`} style={{
                      ...(isUnread && {
                        backgroundColor: 'var(--color-primary)',
                        boxShadow: '0 0 0 4px rgba(115, 92, 0, 0.2)'
                      })
                    }}></span>
                    <span className="line"></span>
                  </div>
                  <div className="timeline-content" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%', gap: '16px' }}>
                    <div style={{ flex: 1 }}>
                      <div className="timeline-content__headline-row">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <p className="item-title" style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-on-surface)' }}>{event.title}</p>
                          {event.isNew ? <span className="timeline-live-chip">مباشر</span> : null}
                          {isUnread && (
                            <span style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              backgroundColor: 'var(--color-primary)',
                              display: 'inline-block'
                            }} title="غير مقروء"></span>
                          )}
                        </div>
                      </div>
                      <p className="item-desc" style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)', marginTop: '2px' }}>{event.desc}</p>
                      <div className="timeline-content__meta-row">
                        <p className="item-time" style={{ fontSize: '11px', color: 'rgba(77, 70, 53, 0.6)', marginTop: '4px', fontWeight: 'bold' }}>{event.time}</p>
                        <p className="item-time item-time-absolute" style={{ fontSize: '11px', color: 'rgba(77, 70, 53, 0.6)', marginTop: '4px', fontWeight: 'bold' }}>
                          {event.absoluteTime || formatPreciseArabicDate(event.timestamp)}
                        </p>
                      </div>
                    </div>
                    {isUnread && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          markAsRead(event.id)
                        }}
                        className="mark-read-btn"
                        title="تعليم كمقروء"
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          backgroundColor: 'rgba(115, 92, 0, 0.08)',
                          border: 'none',
                          color: 'var(--color-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          flexShrink: 0,
                          alignSelf: 'center'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--color-primary)'
                          e.currentTarget.style.color = 'var(--color-on-primary)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(115, 92, 0, 0.08)'
                          e.currentTarget.style.color = 'var(--color-primary)'
                        }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '16px', fontWeight: 'bold' }}>done</span>
                      </button>
                    )}
                  </div>
                </div>
              )
            })}

          </div>
        </div>
      </div>

      {/* Order Details Modal from Notifications */}
      {(selectedActivityOrder || isOrderModalLoading || orderModalError) && (
        <div className="order-details-modal" role="dialog" aria-modal="true" style={{ direction: 'rtl', zIndex: 110 }}>
          <div className="order-details-modal__backdrop" onClick={() => {
            setSelectedActivityOrder(null)
            setIsOrderModalLoading(false)
            setOrderModalError('')
          }} />
          <section className="order-details-modal__panel" style={{ maxWidth: '560px', width: '90%' }}>
            <header className="order-details-modal__header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2>
                  {isOrderModalLoading ? 'جاري تحميل الطلب...' : (selectedActivityOrder ? `تفاصيل الطلب #${selectedActivityOrder.id}` : 'خطأ')}
                </h2>
                {/* Visual marker confirming notification status */}
                {selectedActivityOrder && (
                  <span style={{
                    fontSize: '11px',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(115, 92, 0, 0.1)',
                    color: 'var(--color-primary)',
                    fontWeight: 'bold',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>done_all</span>
                    تم المقروءة تلقائياً
                  </span>
                )}
              </div>
              <button className="order-details-modal__close" onClick={() => {
                setSelectedActivityOrder(null)
                setIsOrderModalLoading(false)
                setOrderModalError('')
              }}>
                ×
              </button>
            </header>

            <div className="order-details-modal__body">
              {isOrderModalLoading && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px', gap: '16px' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    border: '3px solid rgba(115, 92, 0, 0.1)',
                    borderTopColor: 'var(--color-primary)',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                  <p style={{ color: 'var(--color-on-surface-variant)', fontSize: '14px', fontWeight: 'bold' }}>جاري جلب تفاصيل الطلب من الخادم...</p>

                  {/* CSS for loading spinner keyframes if not defined */}
                  <style>{`
                    @keyframes spin {
                      to { transform: rotate(360deg); }
                    }
                  `}</style>
                </div>
              )}

              {orderModalError && (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-error)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '48px', marginBottom: '12px' }}>error</span>
                  <p style={{ fontWeight: 'bold' }}>{orderModalError}</p>
                  <button
                    className="submit-btn"
                    style={{ marginTop: '16px', padding: '8px 16px' }}
                    onClick={() => {
                      if (associatedNotificationId) {
                        handleActivityClick({ id: associatedNotificationId, isRead: true })
                      }
                    }}
                  >
                    إعادة المحاولة
                  </button>
                </div>
              )}

              {selectedActivityOrder && (
                <div>
                  {/* Order info grid */}
                  <div className="order-details-info-grid">
                    <div className="order-info-block">
                      <span>تاريخ الطلب</span>
                      <p dir="ltr">{selectedActivityOrder.date}</p>
                    </div>
                    <div className="order-info-block">
                      <span>طريقة الدفع</span>
                      <p style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', color: 'var(--color-primary)', marginTop: '4px' }}>
                        {selectedActivityOrder.paymentMethod === 'cash' ? (
                          <>
                            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-primary)' }}>payments</span>
                            الدفع عند الاستلام 💵
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-primary)' }}>account_balance_wallet</span>
                            المحافظ الإلكترونية 📱
                          </>
                        )}
                      </p>
                    </div>
                    <div className="order-info-block" style={{ gridColumn: 'span 2' }}>
                      <span>حالة الطلب</span>
                      <div style={{ display: 'flex', alignItems: 'center', marginTop: '4px' }}>
                        <select
                          className={`status-dropdown-badge status-${selectedActivityOrder.status}`}
                          value={selectedActivityOrder.status}
                          disabled={isUpdatingModalOrderStatus}
                          onChange={(event) => handleModalStatusChanged(selectedActivityOrder.rowId, event.target.value)}
                          style={{
                            padding: '4px 8px',
                            fontSize: '13px',
                            fontWeight: '600',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--color-outline-variant)',
                            cursor: 'pointer'
                          }}
                        >
                          {Object.entries(orderStatusLabels).map(([status, label]) => (
                            <option key={status} value={status}>{label}</option>
                          ))}
                        </select>
                        {isUpdatingModalOrderStatus && (
                          <span style={{ fontSize: '11px', color: 'var(--color-primary)', marginRight: '8px' }}>جاري التحديث...</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Purchased Items */}
                  <h4 className="order-details-subtitle" style={{ fontSize: '14px', fontWeight: 'bold', borderBottom: '1px solid rgba(208, 197, 175, 0.25)', paddingBottom: '8px', marginBottom: '12px' }}>
                    المنتجات المطلوبة ({selectedActivityOrder.items.length})
                  </h4>
                  <div className="order-details-items" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    {selectedActivityOrder.items.map((orderItem) => (
                      <div className="order-details-item" key={`${selectedActivityOrder.rowId}-${orderItem.name}`} style={{ borderRadius: 'var(--radius-md)', padding: '10px' }}>
                        <img
                          src={orderItem.imageUrl}
                          alt={orderItem.name}
                          style={{
                            width: '48px',
                            height: '56px',
                            borderRadius: '4px',
                            objectFit: 'cover',
                            border: '1px solid rgba(208, 197, 175, 0.2)'
                          }}
                        />
                        <div className="order-details-item__info">
                          <h4 style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>{orderItem.name}</h4>
                          <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', margin: '2px 0 0 0' }}>
                            {orderItem.meta}
                          </p>
                        </div>
                        <div className="order-details-item__total" style={{ fontWeight: 'bold', fontSize: '13px' }}>
                          {orderItem.price}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Shipping address info */}
                  <h4 className="order-details-subtitle" style={{ fontSize: '14px', fontWeight: 'bold', borderBottom: '1px solid rgba(208, 197, 175, 0.25)', paddingBottom: '8px', marginTop: '20px', marginBottom: '12px' }}>
                    معلومات الشحن والتوصيل
                  </h4>
                  {(() => {
                    const parts = selectedActivityOrder.address.split('|').map(p => p.trim());
                    const hasParts = parts.length >= 3;
                    return (
                      <div className="drawer-address-block" style={{
                        backgroundColor: 'rgba(208, 197, 175, 0.1)',
                        padding: '12px 16px',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '13px',
                        lineHeight: '1.6',
                        color: 'var(--color-on-surface)'
                      }}>
                        <p style={{ margin: '0', fontWeight: 'bold' }}>العميل: {hasParts ? parts[0] : selectedActivityOrder.client}</p>
                        <p style={{ margin: '4px 0 0 0' }}>العنوان: {hasParts ? parts[2] : selectedActivityOrder.address}</p>
                        <p style={{ margin: '4px 0 0 0' }} dir="ltr">الهاتف: {hasParts ? parts[1] : (selectedActivityOrder.phone || 'غير مسجل')}</p>
                      </div>
                    );
                  })()}

                  {/* Financial summary block */}
                  <div className="order-details-summary" style={{ marginTop: '20px', paddingTop: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                      <span style={{ color: 'var(--color-on-surface-variant)' }}>المجموع الفرعي:</span>
                      <span style={{ fontWeight: '600' }}>{selectedActivityOrder.subtotal}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
                      <span style={{ color: 'var(--color-on-surface-variant)' }}>الشحن:</span>
                      <span style={selectedActivityOrder.resolvedShippingFee === 0 ? { color: '#065f46', fontWeight: 'bold' } : { color: 'var(--color-primary)', fontWeight: 'bold' }}>
                        {selectedActivityOrder.resolvedShippingFee === 0 ? 'مجاني' : formatCurrency(selectedActivityOrder.resolvedShippingFee)}
                      </span>
                    </div>
                    {selectedActivityOrder.paymentMethod === 'cash' && selectedActivityOrder.resolvedCodFee > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
                        <span style={{ color: 'var(--color-on-surface-variant)' }}>رسوم الدفع عند الاستلام:</span>
                        <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>
                          {formatCurrency(selectedActivityOrder.resolvedCodFee)}
                        </span>
                      </div>
                    )}
                    <div className="order-details-summary__grand" style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderTop: '2px double var(--color-outline-variant)',
                      paddingTop: '12px',
                      marginTop: '8px'
                    }}>
                      <span style={{ fontWeight: 'bold', fontSize: '16px' }}>الإجمالي الكلي:</span>
                      <span style={{ color: 'var(--color-primary)', fontWeight: 'bold', fontSize: '18px' }}>{selectedActivityOrder.total}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="drawer-footer" style={{ borderTop: '1px solid rgba(208, 197, 175, 0.25)', padding: '16px 24px', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: 'var(--color-surface-container-low)' }}>
              <button
                className="submit-btn"
                onClick={() => {
                  setSelectedActivityOrder(null)
                  setIsOrderModalLoading(false)
                  setOrderModalError('')
                }}
                style={{ minWidth: '100px' }}
              >
                إغلاق
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

