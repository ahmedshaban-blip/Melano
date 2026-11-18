/* eslint-disable react-refresh/only-export-components -- provider + context hook live together by design */
import { createContext, useContext } from 'react'
import { useNotificationAudio } from './realtime/useNotificationAudio.js'
import { useNotificationRealtime } from './realtime/useNotificationRealtime.js'

export const AdminRealtimeContext = createContext(null)

export function useAdminRealtime() {
  const context = useContext(AdminRealtimeContext)

  if (!context) {
    throw new Error('useAdminRealtime must be used within an AdminRealtimeProvider')
  }

  return context
}

export function AdminRealtimeProvider({ children }) {
  const {
    notificationAudioRef,
    audioNotice,
    setAudioNotice,
    isAudioBlocked,
    setIsAudioBlocked,
    unlockAudio,
  } = useNotificationAudio()

  const {
    realtimeNotifications,
    setRealtimeNotifications,
    isRealtimeConnected,
    subscribeToActivity,
    unreadCount,
    markAsRead,
    markAllAsRead,
  } = useNotificationRealtime({ notificationAudioRef, setAudioNotice, setIsAudioBlocked })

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
