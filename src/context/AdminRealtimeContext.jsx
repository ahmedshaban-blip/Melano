/* eslint-disable react-refresh/only-export-components -- provider + context hook live together by design */
import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import { fetchNotifications, markAsRead as persistMarkAsRead, markAllAsRead as persistMarkAllAsRead } from '../services/notificationService.js'
import notificationSound from '../assets/mixkit-long-pop-2358.wav'

export const AdminRealtimeContext = createContext(null)

export function useAdminRealtime() {
  const context = useContext(AdminRealtimeContext)

  if (!context) {
    throw new Error('useAdminRealtime must be used within an AdminRealtimeProvider')
  }

  return context
}

function formatPreciseArabicDate(dateInput) {
  if (!dateInput) return 'الآن'

  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(dateInput))
  } catch {
    return String(dateInput)
  }
}

function getRelativeTimeString(dateInput) {
  if (!dateInput) return 'الآن'
  try {
    const date = new Date(dateInput)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMins < 1) return 'الآن'
    if (diffMins === 1) return 'منذ دقيقة'
    if (diffMins === 2) return 'منذ دقيقتين'
    if (diffMins < 11) return `منذ ${diffMins} دقائق`
    if (diffMins < 60) return `منذ ${diffMins} دقيقة`

    const diffHours = Math.floor(diffMins / 60)
    if (diffHours === 1) return 'منذ ساعة'
    if (diffHours === 2) return 'منذ ساعتين'
    if (diffHours < 11) return `منذ ${diffHours} ساعات`
    if (diffHours < 24) return `منذ ${diffHours} ساعة`

    const diffDays = Math.floor(diffHours / 24)
    if (diffDays === 1) return 'منذ يوم'
    if (diffDays === 2) return 'منذ يومين'
    return `منذ ${diffDays} أيام`
  } catch {
    return 'الآن'
  }
}

function mapDbNotificationToActivity(n) {
  return {
    id: n.activity_id,
    dbId: n.id,
    title: n.title,
    desc: n.desc_content,
    type: n.type,
    time: getRelativeTimeString(n.created_at),
    timestamp: new Date(n.created_at),
    absoluteTime: formatPreciseArabicDate(n.created_at),
    isNew: false,
    isRead: n.is_read
  }
}

export function AdminRealtimeProvider({ children }) {
  const [realtimeNotifications, setRealtimeNotifications] = useState([])
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false)
  const [audioNotice, setAudioNotice] = useState('انقر لتفعيل صوت التنبيهات 🔊')
  const [isAudioBlocked, setIsAudioBlocked] = useState(true)
  const notificationAudioRef = useRef(null)
  const listenersRef = useRef([])

  const subscribeToActivity = (listener) => {
    listenersRef.current.push(listener)
    return () => {
      listenersRef.current = listenersRef.current.filter(l => l !== listener)
    }
  }

  const markAsRead = async (id) => {
    // Optimistic local state update
    setRealtimeNotifications(current =>
      current.map(n => n.id === id ? { ...n, isRead: true } : n)
    )

    try {
      await persistMarkAsRead(id)
    } catch (err) {
      console.error('Failed to mark notification as read in database:', err)
    }
  }

  const markAllAsRead = async (ids = []) => {
    if (ids.length === 0) return

    // Optimistic local state update
    setRealtimeNotifications(current =>
      current.map(n => ids.includes(n.id) ? { ...n, isRead: true } : n)
    )

    try {
      await persistMarkAllAsRead(ids)
    } catch (err) {
      console.error('Failed to mark all notifications as read in database:', err)
    }
  }

  const unreadCount = realtimeNotifications.filter(n => !n.isRead).length

  const unlockAudio = async () => {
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
      console.warn('Manual audio unlock failed:', err)
    }
  }

  // Setup sound player and autoplay unlock listener
  useEffect(() => {
    notificationAudioRef.current = new Audio(notificationSound)
    notificationAudioRef.current.preload = 'auto'

    const handleFirstInteraction = async () => {
      try {
        if (notificationAudioRef.current) {
          notificationAudioRef.current.currentTime = 0
          // Play and immediately pause to unlock the audio context
          await notificationAudioRef.current.play()
          notificationAudioRef.current.pause()
          notificationAudioRef.current.currentTime = 0
          setIsAudioBlocked(false)
          setAudioNotice('صوت التنبيهات مفعّل ونشط 🔊')
        }

        // Remove interaction listeners once unlocked
        window.removeEventListener('click', handleFirstInteraction)
        window.removeEventListener('keydown', handleFirstInteraction)
      } catch {
        // Autoplay is blocked until the user interacts; the click/keydown
        // listener above retries the unlock on first interaction.
      }
    }

    window.addEventListener('click', handleFirstInteraction)
    window.addEventListener('keydown', handleFirstInteraction)

    return () => {
      if (notificationAudioRef.current) {
        notificationAudioRef.current.pause()
        notificationAudioRef.current = null
      }
      window.removeEventListener('click', handleFirstInteraction)
      window.removeEventListener('keydown', handleFirstInteraction)
    }
  }, [])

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
    const existingChannels = typeof supabase.getChannels === 'function' ? supabase.getChannels() : []
    const existingChannel = existingChannels.find(ch => ch.name === 'admin-dashboard-notifications' || ch.topic === 'realtime:admin-dashboard-notifications')
    if (existingChannel) {
      supabase.removeChannel(existingChannel)
    }

    const channel = supabase
      .channel('admin-dashboard-notifications')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, async (payload) => {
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
      })
      .subscribe((status) => {
        setIsRealtimeConnected(status === 'SUBSCRIBED')
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return (
    <AdminRealtimeContext.Provider
      value={{
        realtimeNotifications,
        setRealtimeNotifications,
        isRealtimeConnected,
        audioNotice,
        setAudioNotice,
        notificationAudioRef,
        subscribeToActivity,
        unreadCount,
        markAsRead,
        markAllAsRead,
        isAudioBlocked,
        unlockAudio,
      }}
    >
      {children}
    </AdminRealtimeContext.Provider>
  )
}
