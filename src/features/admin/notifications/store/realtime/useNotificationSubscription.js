import { useEffect } from 'react'
import { subscribeToNotificationChanges, removeNotificationChannel } from '../../services/notificationRealtimeService.js'
import { fetchNotifications } from '../../services/notificationService.js'
import { createNotificationChangeHandler } from './notificationChannelHandler.js'
import { mapDbNotificationToActivity } from './notificationFormatters.js'
import notificationSound from '../../../../../assets/mixkit-long-pop-2358.wav'

/**
 * Initial notification load + Supabase realtime subscription lifecycle,
 * including the play-sound helper invoked on each realtime insert.
 */
export function useNotificationSubscription({
  notificationAudioRef,
  setAudioNotice,
  setIsAudioBlocked,
  setRealtimeNotifications,
  setIsRealtimeConnected,
  listenersRef,
}) {
  // Main notifications loading and subscription
  useEffect(() => {
    async function playNotificationSound() {
      try {
        if (!notificationAudioRef.current) {
          notificationAudioRef.current = new Audio(notificationSound)
          notificationAudioRef.current.preload = 'auto'
        }
        notificationAudioRef.current.currentTime = 0
        await notificationAudioRef.current.play()
        setIsAudioBlocked(false)
        setAudioNotice('صوت التنبيهات مفعّل ونشط 🔊')
      } catch (err) {
        console.warn('Audio playback blocked by browser:', err)
        setIsAudioBlocked(true)
        setAudioNotice('تم حظر الصوت، اضغط هنا لتفعيله 🔊')
      }
    }

    async function loadInitialNotifications() {
      try {
        const data = await fetchNotifications({ limit: 80 })
        if (data) {
          setRealtimeNotifications(data.map(mapDbNotificationToActivity))
        }
      } catch (err) {
        console.error('Failed to load initial notifications:', err)
      }
    }

    loadInitialNotifications()

    // Realtime channel - clean up any pre-existing channel with same name to prevent duplicate subscription error
    const channel = subscribeToNotificationChanges(
      createNotificationChangeHandler({ setRealtimeNotifications, listenersRef, playNotificationSound }),
      (status) => {
        setIsRealtimeConnected(status === 'SUBSCRIBED')
      }
    )

    return () => {
      removeNotificationChannel(channel)
    }
    // Stable ref/setter props from the parent hook; mount-once is intended.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
