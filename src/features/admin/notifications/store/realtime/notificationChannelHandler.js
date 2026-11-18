import { mapDbNotificationToActivity } from './notificationFormatters.js'

/**
 * Builds the realtime `postgres_changes` handler: prepend inserts (deduped,
 * capped at 80), sync read state on updates, drop deletes. Kept separate so the
 * subscription effect stays small.
 */
export function createNotificationChangeHandler({ setRealtimeNotifications, listenersRef, playNotificationSound }) {
  return async (payload) => {
    if (payload.eventType === 'INSERT') {
      const nextActivity = mapDbNotificationToActivity(payload.new)

      setRealtimeNotifications(current => {
        // Avoid duplicate inserts
        if (current.some(n => n.id === nextActivity.id)) return current
        const nextList = [nextActivity, ...current].slice(0, 80)
        return nextList
      })

      // Notify legacy listeners if any
      listenersRef.current.forEach(listener => {
        try {
          listener(nextActivity)
        } catch (err) {
          console.error('Error in legacy listener:', err)
        }
      })

      await playNotificationSound()
    }
    else if (payload.eventType === 'UPDATE') {
      const updated = mapDbNotificationToActivity(payload.new)
      setRealtimeNotifications(current =>
        current.map(n => n.id === updated.id ? { ...n, isRead: updated.isRead } : n)
      )
    }
    else if (payload.eventType === 'DELETE') {
      setRealtimeNotifications(current =>
        current.filter(n => n.id !== payload.old.activity_id)
      )
    }
  }
}
