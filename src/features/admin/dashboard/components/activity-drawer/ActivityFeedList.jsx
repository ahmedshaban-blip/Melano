import { ActivityTimelineItem } from './ActivityTimelineItem.jsx'

export function ActivityFeedList({ filteredActivities, onItemClick }) {
  return (
    <div className="timeline-feed" style={{ direction: 'rtl', overflowY: 'auto', flex: 1, paddingLeft: '8px' }}>
      {filteredActivities.length === 0 ? (
        <p className="text-on-surface-variant font-body-md" style={{ textAlign: 'center', marginTop: '32px' }}>لا توجد أنشطة مطابقة للتصفية.</p>
      ) : null}
      {filteredActivities.map((event) => (
        <ActivityTimelineItem key={event.id} event={event} onClick={() => onItemClick(event)} />
      ))}
    </div>
  )
}
