import { AdminChartSection } from '../../components/AdminChartSection.jsx'
import { AdminLiveActivityCard } from '../../components/AdminLiveActivityCard.jsx'

export function DashboardDetailsGrid({ dashboard, realtime, onOpenActivityDrawer, onPeriodChange }) {
  return (
    <section className="dashboard-details-grid">
      <AdminChartSection
        chartData={dashboard.chartData}
        timePeriod={dashboard.timePeriod}
        onPeriodChange={onPeriodChange}
      />

      <AdminLiveActivityCard
        isRealtimeConnected={realtime.isRealtimeConnected}
        unreadCount={realtime.unreadCount}
        audioNotice={realtime.audioNotice}
        isAudioBlocked={realtime.isAudioBlocked}
        onUnlockAudio={realtime.unlockAudio}
        notifications={realtime.realtimeNotifications}
        onViewAllActivity={onOpenActivityDrawer}
      />
    </section>
  )
}
