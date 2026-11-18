import { useRef, useState } from 'react'
import { markAsRead as persistMarkAsRead, markAllAsRead as persistMarkAllAsRead } from '../../services/notificationService.js'
import { useNotificationSubscription } from './useNotificationSubscription.js'

/**
 * Owns the realtime notification list: read-state mutations, unread count, the
 * legacy listener fan-out and the subscription lifecycle.
 */
export function useNotificationRealtime({ notificationAudioRef, setAudioNotice, setIsAudioBlocked }) {
  const [realtimeNotifications, setRealtimeNotifications] = useState([])
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false)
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

  useNotificationSubscription({
    notificationAudioRef,
    setAudioNotice,
    setIsAudioBlocked,
    setRealtimeNotifications,
    setIsRealtimeConnected,
    listenersRef,
  })

  return {
    realtimeNotifications,
    setRealtimeNotifications,
    isRealtimeConnected,
    subscribeToActivity,
    unreadCount,
    markAsRead,
    markAllAsRead,
  }
}
