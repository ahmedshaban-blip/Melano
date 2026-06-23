import { Link } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { useEffect, useState } from 'react'
import { dashboardOverview, trendLabel, exportDashboardToExcel } from '../../services/dashboardService.js'
import { formatCurrency } from '../../services/productService.js'
import { supabase } from '../../lib/supabaseClient.js'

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
  const [timePeriod, setTimePeriod] = useState('all')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [appliedCustomStart, setAppliedCustomStart] = useState(null)
  const [appliedCustomEnd, setAppliedCustomEnd] = useState(null)
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)

  const [metrics, setMetrics] = useState(defaultMetrics)
  const [activityEvents, setActivityEvents] = useState([])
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
  const [isSavingThreshold, setIsSavingThreshold] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [selectedRestockProduct, setSelectedRestockProduct] = useState(null)
  const [restockAmount, setRestockAmount] = useState(10)
  const [isUpdatingStock, setIsUpdatingStock] = useState(false)
  const [stockError, setStockError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let isMounted = true
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)

    async function loadDashboard() {
      try {
        const overview = await dashboardOverview(timePeriod, appliedCustomStart, appliedCustomEnd)

        if (isMounted) {
          setMetrics(overview.metrics)
          setActivityEvents(overview.activities)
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

  const handleSaveFreeShippingThreshold = async () => {
    setIsSavingThreshold(true)
    setDashboardError('')
    try {
      const { error } = await supabase
        .from('settings')
        .upsert({ key: 'free_shipping_threshold', value: freeShippingThresholdInput })

      if (error) throw error
      alert('تم حفظ الحد الأدنى للشحن المجاني بنجاح.')
    } catch (err) {
      console.error(err)
      setDashboardError('تعذر حفظ الحد الأدنى للشحن المجاني: ' + err.message)
    } finally {
      setIsSavingThreshold(false)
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

  const periodChanged = (e) => {
    const val = e.target.value
    setTimePeriod(val)
    if (val !== 'custom') {
      setAppliedCustomStart(null)
      setAppliedCustomEnd(null)
    }
  }

  const getPeriodLabel = () => {
    if (timePeriod === 'all') return 'أكتوبر 2023 - اليوم'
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

  return (
    <AdminLayout>
      {/* Header section */}
      <header className="dashboard-header">
        <div>
          <h2>نظرة عامة</h2>
          <p className="font-body-md text-on-surface-variant">مقاييس الأداء لشركة ميلانو لمستحضرات التجميل الفاخرة.</p>
        </div>
        <div className="header-actions" style={{ position: 'relative' }}>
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
                    أكتوبر 2023 - اليوم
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
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>حد الشحن المجاني</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>الحد الأدنى لقيمة السلة التي يحصل عندها العميل على توصيل مجاني.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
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
            <button
              onClick={handleSaveFreeShippingThreshold}
              disabled={isSavingThreshold}
              className="export-btn"
              style={{ minHeight: 'unset', padding: '8px 16px', margin: 0 }}
            >
              {isSavingThreshold ? 'جاري الحفظ...' : 'حفظ التعديل'}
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
          <p className="card-footer-text">قيمة الطلبات المسجلة في Supabase</p>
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
          <p className="card-footer-text">عملاء مسجلون في Supabase</p>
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
              <option value="all">أكتوبر 2023 - اليوم</option>
              <option value="7-days">آخر 7 أيام</option>
              <option value="30-days">آخر 30 يوماً</option>
              <option value="year">السنة الحالية</option>
              {timePeriod === 'custom' && (
                <option value="custom">فترة مخصصة</option>
              )}
            </select>
          </div>
          <div className="chart-canvas">
            {/* SVG line graph */}
            <svg preserveAspectRatio="none" viewBox="0 0 1000 200">
              <path
                d="M0,180 Q100,160 200,170 T400,100 T600,120 T800,40 T1000,60 L1000,200 L0,200 Z"
                fill="rgba(212, 175, 55, 0.05)"
              />
              <path
                d="M0,180 Q100,160 200,170 T400,100 T600,120 T800,40 T1000,60"
                fill="none"
                stroke="#d4af37"
                strokeWidth="3"
              />
              <circle
                className="pulse-point"
                cx="800"
                cy="40"
                fill="#d4af37"
                r="6"
              />
            </svg>
            <div className="axis-labels">
              <span>الاثنين</span>
              <span>الثلاثاء</span>
              <span>الأربعاء</span>
              <span>الخميس</span>
              <span>الجمعة</span>
              <span>السبت</span>
              <span>الأحد</span>
            </div>
          </div>
          <div className="chart-legend">
            <div className="legend-item">
              <span className="dot" style={{ backgroundColor: 'var(--color-primary)' }}></span>
              <span>المبيعات عبر الإنترنت</span>
            </div>
            <div className="legend-item">
              <span className="dot" style={{ backgroundColor: 'var(--color-secondary)' }}></span>
              <span>شراكات التجزئة</span>
            </div>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="live-activity-card-wrapper">
          <h4>النشاط المباشر</h4>
          <div className="timeline-feed">
            {activityEvents.length === 0 ? (
              <p className="text-on-surface-variant font-body-md">لا يوجد نشاط لعرضه حالياً.</p>
            ) : null}
            {activityEvents.map((event) => (
              <div className="timeline-item" key={event.id}>
                <div className="timeline-badge">
                  <span className={`badge-dot dot-${event.type}`}></span>
                  <span className="line"></span>
                </div>
                <div className="timeline-content">
                  <p className="item-title">{event.title}</p>
                  <p className="item-desc">{event.desc}</p>
                  <p className="item-time">{event.time}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="view-all-btn" onClick={() => alert('تحميل المزيد من الإشعارات...')}>
            عرض جميع الإشعارات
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
            <article className="luxury-product-spotlight-card" key={prod.sku}>
              <div className="image-container">
                <img
                  src={prod.imageUrl}
                  alt={prod.title}
                />
              </div>
              <div className="card-body">
                <div className="product-meta">
                  <span className={`stock-status-badge ${prod.statusClass}`}>{prod.status}</span>
                  <span className="product-sku">SKU: {prod.sku}</span>
                </div>
                <h5>{prod.title}</h5>
                <p className="product-price">{prod.price}</p>
                <div className="product-actions">
                  <button onClick={() => alert(`تعديل المنتج ${prod.sku}`)}>
                    تعديل المنتج
                  </button>
                  <button onClick={() => {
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
        <p>© 2024 ميلانو لمستحضرات التجميل الفاخرة. جميع الحقوق محفوظة.</p>
        <div className="footer-links">
          <a href="#" onClick={(e) => { e.preventDefault(); alert('سياسة الخصوصية'); }}>سياسة الخصوصية</a>
          <a href="#" onClick={(e) => { e.preventDefault(); alert('بوابة الدعم'); }}>بوابة الدعم</a>
          <a href="#" onClick={(e) => { e.preventDefault(); alert('وثائق واجهة البرمجيات'); }}>وثائق واجهة البرمجيات</a>
        </div>
      </footer>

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
                  <p className="text-on-surface-variant font-body-sm" style={{ margin: '4px 0 0' }}>SKU: {selectedRestockProduct.sku}</p>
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
    </AdminLayout>
  )
}
