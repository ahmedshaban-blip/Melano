import { AdminDashboardHeader } from '../../components/AdminDashboardHeader.jsx'
import { AdminPeriodDatePicker } from '../../components/AdminPeriodDatePicker.jsx'
import { AdminLowStockAlertCard } from '../../components/AdminLowStockAlertCard.jsx'

export function DashboardTopSection({ dashboard, period, realtime, onOpenActivityDrawer, onSelectLowStockProduct }) {
  const {
    isDatePickerOpen,
    setIsDatePickerOpen,
    periodLabel,
    closeDatePicker,
    selectPresetPeriod,
    applyCustomPeriod,
    resetPeriod,
  } = period

  return (
    <>
      <AdminDashboardHeader
        isRealtimeConnected={realtime.isRealtimeConnected}
        unreadCount={realtime.unreadCount}
        onOpenActivityDrawer={onOpenActivityDrawer}
        periodLabel={periodLabel}
        onToggleDatePicker={() => setIsDatePickerOpen(!isDatePickerOpen)}
        isExporting={dashboard.isExporting}
        onExport={dashboard.handleExport}
      >
        {isDatePickerOpen && (
          <AdminPeriodDatePicker
            timePeriod={dashboard.timePeriod}
            customStart={dashboard.customStart}
            customEnd={dashboard.customEnd}
            onClose={closeDatePicker}
            onCustomStartChange={(e) => dashboard.setCustomStart(e.target.value)}
            onCustomEndChange={(e) => dashboard.setCustomEnd(e.target.value)}
            onSelectPresetPeriod={selectPresetPeriod}
            onApplyCustomPeriod={applyCustomPeriod}
            onResetPeriod={resetPeriod}
          />
        )}
      </AdminDashboardHeader>

      {dashboard.dashboardError ? (
        <div
          className="luxury-dashboard-card"
          style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}
        >
          {dashboard.dashboardError}
        </div>
      ) : null}

      <AdminLowStockAlertCard onSelectProduct={onSelectLowStockProduct} refreshKey={dashboard.refreshKey} />
    </>
  )
}
