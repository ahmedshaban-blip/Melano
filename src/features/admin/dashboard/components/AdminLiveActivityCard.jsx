import { LiveActivityStatusHeader } from './live-activity/LiveActivityStatusHeader.jsx'
import { LiveAudioStatusRow } from './live-activity/LiveAudioStatusRow.jsx'
import { LiveActivityFeedItem } from './live-activity/LiveActivityFeedItem.jsx'

export function AdminLiveActivityCard({
  isRealtimeConnected,
  unreadCount,
  audioNotice,
  isAudioBlocked,
  onUnlockAudio,
  notifications,
  onViewAllActivity,
}) {
  return (
    <div className="live-activity-card-wrapper">
      <div className="live-activity-card-header" style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderBottom: '1px solid rgba(210, 121, 175, 0.15)', paddingBottom: '16px', marginBottom: '16px' }}>
        <LiveActivityStatusHeader isRealtimeConnected={isRealtimeConnected} unreadCount={unreadCount} />
        <LiveAudioStatusRow
          audioNotice={audioNotice}
          isAudioBlocked={isAudioBlocked}
          onUnlockAudio={onUnlockAudio}
          notifications={notifications}
        />
      </div>

      <div className="timeline-feed">
        {notifications.length === 0 ? (
          <p className="text-on-surface-variant font-body-md" style={{ textAlign: 'center', padding: '24px 0' }}>لا يوجد نشاط لعرضه حالياً.</p>
        ) : null}
        {notifications.slice(0, 3).map((event) => (
          <LiveActivityFeedItem key={event.id} event={event} />
        ))}
      </div>
      <button className="view-all-btn" onClick={onViewAllActivity} style={{ marginTop: '16px' }}>
        عرض السجل الكامل
      </button>
    </div>
  )
}
