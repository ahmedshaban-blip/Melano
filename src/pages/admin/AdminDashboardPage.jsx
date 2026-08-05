import { useState } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { useSeo } from '../../hooks/useSeo.js'
import { useAdminRealtime } from '../../context/adminRealtimeContext.js'
import { formatArabicDate } from './dashboard/constants.jsx'

import { useAdminDashboardData } from './dashboard/hooks/useAdminDashboardData.js'
import { useAdminActivityOrderModal } from './dashboard/hooks/useAdminActivityOrderModal.js'

import { AdminMetricsGrid } from './dashboard/components/AdminMetricsGrid.jsx'
import { AdminChartSection } from './dashboard/components/AdminChartSection.jsx'
import { AdminSpotlightProducts } from './dashboard/components/AdminSpotlightProducts.jsx'
import { AdminSettingsPanel } from './dashboard/components/AdminSettingsPanel.jsx'
import { AdminActivityDrawer } from './dashboard/components/AdminActivityDrawer.jsx'
import { AdminOrderDetailsModal } from './dashboard/components/AdminOrderDetailsModal.jsx'
import { RestockModal } from './dashboard/components/RestockModal.jsx'
import { AdminLowStockAlertCard } from './dashboard/components/AdminLowStockAlertCard.jsx'
import { AdminClientDetailsModal } from './dashboard/components/AdminClientDetailsModal.jsx'
import { fetchCustomerById } from '../../services/customerService.js'
import { productRow, dashboardProductFromRow } from '../../services/productService.js'
import CopyrightNotice from '../../components/common/CopyrightNotice.jsx'

export default function AdminDashboardPage() {
  useSeo({
    title: 'لوحة التحكم للمشرف',
    noindex: true,
  })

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

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const [isActivityDrawerOpen, setIsActivityDrawerOpen] = useState(false)
  const [activityFilter, setActivityFilter] = useState('all')

  const {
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
  } = useAdminDashboardData()

  const {
    selectedActivityOrder,
    setSelectedActivityOrder,
    isOrderModalLoading,
    orderModalError,
    isUpdatingModalOrderStatus,
    handleActivityClick,
    handleModalStatusChanged,
  } = useAdminActivityOrderModal(shippingFeeInput, codFeeInput, markAsRead, setRefreshKey)

  const [selectedClientModal, setSelectedClientModal] = useState(null)

  const handleUnifiedActivityClick = async (event) => {
    if (!event) return

    const eventId = String(event.id || '')
    if (event.isRead === false && markAsRead) {
      markAsRead(eventId)
    }

    const isOrder = eventId.startsWith('order-') || event.type === 'orders' || event.type === 'order'
    const isStock = eventId.startsWith('stock-') || eventId.startsWith('product-') || Boolean(event.productId) || event.type === 'stock' || event.type === 'products'
    const isCustomer = eventId.startsWith('customer-') || event.type === 'customers' || event.type === 'customer'

    if (isOrder) {
      await handleActivityClick(event)
    } else if (isStock) {
      const rawProductId = event.productId || event.entityId || eventId.replace(/^(stock|product)-/, '')
      try {
        let prod = spotlightProducts.find(p => p.id === rawProductId)
        if (!prod && rawProductId) {
          const rawRow = await productRow(rawProductId)
          if (rawRow) {
            prod = dashboardProductFromRow(rawRow)
          }
        }
        if (!prod && spotlightProducts.length > 0) {
          prod = spotlightProducts[0]
        }
        if (prod) {
          setSelectedRestockProduct(prod)
        } else {
          // Fallback product object if DB is offline or mock
          setSelectedRestockProduct({
            id: rawProductId || 'prod-1',
            title: event.title || 'منتج ميلانو',
            status: 'مخزون منخفض',
            statusClass: 'status-low',
            quantity: 5,
            imageUrl: 'https://placehold.co/600x800/f7f0e3/735c00?text=Melano'
          })
        }
      } catch (err) {
        console.error('Error opening product restock modal:', err)
        if (spotlightProducts.length > 0) {
          setSelectedRestockProduct(spotlightProducts[0])
        }
      }
    } else if (isCustomer) {
      const customerId = event.entityId || eventId.replace(/^customer-/, '')
      try {
        const cust = await fetchCustomerById(customerId)
        setSelectedClientModal(cust || { full_name: event.title, phone: event.desc || 'غير مسجل' })
      } catch {
        setSelectedClientModal({ full_name: event.title, phone: event.desc || 'غير مسجل' })
      }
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
              onClick={() => setIsActivityDrawerOpen(true)}
              aria-label="فتح سجل الأنشطة والإشعارات"
            >
              <span className="dashboard-notification-trigger__icon material-symbols-outlined">notifications</span>
              <span className="dashboard-notification-trigger__copy">
                <strong>الإشعارات المباشرة</strong>
                <small>{isRealtimeConnected ? 'الاتصال المباشر يعمل الآن' : 'جاري تهيئة الاتصال المباشر'}</small>
              </span>
              <span className={`dashboard-notification-trigger__count ${unreadCount > 0 ? 'has-unread' : ''}`}>
                {unreadCount}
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
                <div
                  style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 998,
                    background: 'transparent'
                  }}
                  onClick={() => setIsDatePickerOpen(false)}
                />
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
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {[
                      { id: 'all', label: 'جميع الأوقات' },
                      { id: '7-days', label: 'آخر 7 أيام' },
                      { id: '30-days', label: 'آخر 30 يوماً' },
                      { id: 'year', label: 'السنة الحالية' }
                    ].map(p => (
                      <button
                        key={p.id}
                        onClick={() => { setTimePeriod(p.id); setAppliedCustomStart(null); setAppliedCustomEnd(null); setIsDatePickerOpen(false); }}
                        style={{
                          padding: '8px 12px',
                          background: timePeriod === p.id ? 'var(--color-primary-container)' : 'transparent',
                          color: timePeriod === p.id ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)',
                          border: '1px solid rgba(208, 197, 175, 0.2)',
                          borderRadius: 'var(--radius-md)',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: timePeriod === p.id ? '600' : 'normal'
                        }}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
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

        <AdminLowStockAlertCard onSelectProduct={handleUnifiedActivityClick} />

        <AdminSettingsPanel
          shippingFeeInput={shippingFeeInput}
          setShippingFeeInput={setShippingFeeInput}
          isSavingFee={isSavingFee}
          onSaveShippingFee={handleSaveShippingFee}
          codFeeInput={codFeeInput}
          setCodFeeInput={setCodFeeInput}
          isSavingCodFee={isSavingCodFee}
          onSaveCodFee={handleSaveCodFee}
          phoneInput={phoneInput}
          setPhoneInput={setPhoneInput}
          isSavingPhone={isSavingPhone}
          onSavePhone={handleSavePhone}
          freeShippingThresholdInput={freeShippingThresholdInput}
          setFreeShippingThresholdInput={setFreeShippingThresholdInput}
          freeShippingActiveInput={freeShippingActiveInput}
          setFreeShippingActiveInput={setFreeShippingActiveInput}
          isSavingThreshold={isSavingThreshold}
          onSaveFreeShippingSettings={handleSaveFreeShippingSettings}
          walletNumberInput={walletNumberInput}
          setWalletNumberInput={setWalletNumberInput}
          isSavingWallet={isSavingWallet}
          onSaveWalletNumber={handleSaveWalletNumber}
          instapayAddressInput={instapayAddressInput}
          setInstapayAddressInput={setInstapayAddressInput}
          instapayPhoneInput={instapayPhoneInput}
          setInstapayPhoneInput={setInstapayPhoneInput}
          isSavingInstapay={isSavingInstapay}
          onSaveInstapay={handleSaveInstapay}
        />

        <AdminMetricsGrid
          metrics={metrics}
          isLoading={isLoading}
          newAvailabilityRequests={newAvailabilityRequests}
        />

        <section className="dashboard-details-grid">
          <AdminChartSection
            chartData={chartData}
            timePeriod={timePeriod}
            onPeriodChange={periodChanged}
          />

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
                <span className={`live-badge ${unreadCount > 0 ? 'has-unread' : ''}`} style={{
                  fontSize: '11px',
                  padding: '6px 12px 7px',
                  borderRadius: '999px',
                  fontWeight: '700',
                  background: unreadCount > 0 ? 'var(--color-primary)' : 'rgba(115, 92, 0, 0.08)',
                  color: unreadCount > 0 ? 'var(--color-on-primary)' : 'var(--color-primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: '1',
                  transition: 'all 0.2s ease'
                }}>
                  <span style={{ display: 'inline-block', transform: 'translateY(-1px)' }}>
                    {unreadCount} غير مقروء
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
              {realtimeNotifications.length === 0 ? (
                <p className="text-on-surface-variant font-body-md" style={{ textAlign: 'center', padding: '24px 0' }}>لا يوجد نشاط لعرضه حالياً.</p>
              ) : null}
              {realtimeNotifications.slice(0, 3).map((event) => (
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
            <button className="view-all-btn" onClick={() => setIsActivityDrawerOpen(true)} style={{ marginTop: '16px' }}>
              عرض السجل الكامل
            </button>
          </div>
        </section>

        <AdminSpotlightProducts
          spotlightProducts={spotlightProducts}
          dashboardError={dashboardError}
          onOpenRestockModal={(prod) => {
            setSelectedRestockProduct(prod)
            setRestockAmount(10)
          }}
        />

        <footer className="admin-footer-copyright">
          <CopyrightNotice />
        </footer>
      </AdminLayout>

      <RestockModal
        product={selectedRestockProduct}
        restockAmount={restockAmount}
        setRestockAmount={setRestockAmount}
        isUpdatingStock={isUpdatingStock}
        stockError={stockError}
        onClose={() => setSelectedRestockProduct(null)}
        onSaveStock={handleSaveStock}
      />

      <AdminActivityDrawer
        isOpen={isActivityDrawerOpen}
        onClose={() => setIsActivityDrawerOpen(false)}
        allActivities={realtimeNotifications}
        activityFilter={activityFilter}
        setActivityFilter={setActivityFilter}
        unreadCount={unreadCount}
        markAllAsRead={markAllAsRead}
        onActivityClick={handleUnifiedActivityClick}
      />

      <AdminOrderDetailsModal
        order={selectedActivityOrder}
        isLoading={isOrderModalLoading}
        error={orderModalError}
        isUpdatingStatus={isUpdatingModalOrderStatus}
        onClose={() => setSelectedActivityOrder(null)}
        onStatusChange={handleModalStatusChanged}
      />

      <AdminClientDetailsModal
        client={selectedClientModal}
        onClose={() => setSelectedClientModal(null)}
      />
    </>
  )
}
