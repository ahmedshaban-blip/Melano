import { useState } from 'react'
import { useSeo } from '../../../../shared/hooks/useSeo.js'
import { useAdminRealtime } from '../../notifications/index.js'
import { formatArabicDate } from '../constants.js'

import { useAdminDashboardData } from '../hooks/useAdminDashboardData.js'
import { useAdminActivityOrderModal } from '../hooks/useAdminActivityOrderModal.js'

import { AdminMetricsGrid } from '../components/AdminMetricsGrid.jsx'
import { AdminChartSection } from '../components/AdminChartSection.jsx'
import { AdminSpotlightProducts } from '../components/AdminSpotlightProducts.jsx'
import { AdminSettingsPanel } from '../components/AdminSettingsPanel.jsx'
import { AdminActivityDrawer } from '../components/AdminActivityDrawer.jsx'
import { AdminDashboardHeader } from '../components/AdminDashboardHeader.jsx'
import { AdminPeriodDatePicker } from '../components/AdminPeriodDatePicker.jsx'
import { AdminAudioUnlockBanner } from '../components/AdminAudioUnlockBanner.jsx'
import { AdminLiveActivityCard } from '../components/AdminLiveActivityCard.jsx'
import { AdminOrderDetailsModal } from '../../../orders/index.js'
import { RestockModal } from '../components/RestockModal.jsx'
import { AdminLowStockAlertCard } from '../components/AdminLowStockAlertCard.jsx'
import { AdminClientDetailsModal } from '../components/AdminClientDetailsModal.jsx'
import { fetchCustomerById } from '../../../account/index.js'
import { productRow, dashboardProductFromRow, productImageUrlFallback } from '../../../catalog/index.js'
import CopyrightNotice from '../../../../shared/ui/CopyrightNotice.jsx'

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
            imageUrl: productImageUrlFallback()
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

  const closeDatePicker = () => setIsDatePickerOpen(false)

  const selectPresetPeriod = (periodId) => {
    setTimePeriod(periodId)
    setAppliedCustomStart(null)
    setAppliedCustomEnd(null)
    closeDatePicker()
  }

  const applyCustomPeriod = () => {
    if (!customStart) {
      alert('يرجى تحديد تاريخ البدء للفترة المخصصة.')
      return
    }
    setTimePeriod('custom')
    setAppliedCustomStart(customStart)
    setAppliedCustomEnd(customEnd)
    closeDatePicker()
  }

  const resetPeriod = () => {
    setCustomStart('')
    setCustomEnd('')
    setAppliedCustomStart(null)
    setAppliedCustomEnd(null)
    setTimePeriod('all')
    closeDatePicker()
  }

  return (
    <>
      <>
        {/* Header section */}
        <AdminDashboardHeader
          isRealtimeConnected={isRealtimeConnected}
          unreadCount={unreadCount}
          onOpenActivityDrawer={() => setIsActivityDrawerOpen(true)}
          periodLabel={getPeriodLabel()}
          onToggleDatePicker={() => setIsDatePickerOpen(!isDatePickerOpen)}
          isExporting={isExporting}
          onExport={handleExport}
        >
          {isDatePickerOpen && (
            <AdminPeriodDatePicker
              timePeriod={timePeriod}
              customStart={customStart}
              customEnd={customEnd}
              onClose={closeDatePicker}
              onCustomStartChange={(e) => setCustomStart(e.target.value)}
              onCustomEndChange={(e) => setCustomEnd(e.target.value)}
              onSelectPresetPeriod={selectPresetPeriod}
              onApplyCustomPeriod={applyCustomPeriod}
              onResetPeriod={resetPeriod}
            />
          )}
        </AdminDashboardHeader>

        {isAudioBlocked && (
          <AdminAudioUnlockBanner onUnlockAudio={unlockAudio} />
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

          <AdminLiveActivityCard
            isRealtimeConnected={isRealtimeConnected}
            unreadCount={unreadCount}
            audioNotice={audioNotice}
            isAudioBlocked={isAudioBlocked}
            onUnlockAudio={unlockAudio}
            notifications={realtimeNotifications}
            onViewAllActivity={() => setIsActivityDrawerOpen(true)}
          />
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
      </>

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
