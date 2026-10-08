import { useState } from 'react'
import { useSeo } from '../../../../shared/hooks/useSeo.js'
import { useAdminRealtime } from '../../notifications/index.js'

import { useAdminDashboardData } from '../hooks/useAdminDashboardData.js'
import { useAdminActivityOrderModal } from '../hooks/useAdminActivityOrderModal.js'
import { useDashboardPeriod } from '../hooks/useDashboardPeriod.js'
import { useUnifiedActivityClick } from '../hooks/useUnifiedActivityClick.js'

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

  const {
    isDatePickerOpen,
    setIsDatePickerOpen,
    periodLabel,
    handlePeriodChange,
    closeDatePicker,
    selectPresetPeriod,
    applyCustomPeriod,
    resetPeriod,
  } = useDashboardPeriod({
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
  })

  const {
    selectedClientModal,
    setSelectedClientModal,
    handleUnifiedActivityClick,
  } = useUnifiedActivityClick({
    spotlightProducts,
    markAsRead,
    handleActivityClick,
    setSelectedRestockProduct,
  })

  return (
    <>
      <>
        {/* Header section */}
        <AdminDashboardHeader
          isRealtimeConnected={isRealtimeConnected}
          unreadCount={unreadCount}
          onOpenActivityDrawer={() => setIsActivityDrawerOpen(true)}
          periodLabel={periodLabel}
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
            onPeriodChange={handlePeriodChange}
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