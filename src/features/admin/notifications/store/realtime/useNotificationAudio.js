import { useRef, useState } from 'react'
import notificationSound from '../../../../../assets/mixkit-long-pop-2358.wav'
import { useNotificationAudioUnlock } from './useNotificationAudioUnlock.js'

/**
 * Owns the notification audio element: autoplay unlock on first interaction and
 * manual unlock. The per-insert play helper lives in the subscription effect.
 */
export function useNotificationAudio() {
  const [audioNotice, setAudioNotice] = useState('انقر لتفعيل صوت التنبيهات 🔊')
  const [isAudioBlocked, setIsAudioBlocked] = useState(true)
  const notificationAudioRef = useRef(null)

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

  useNotificationAudioUnlock({ notificationAudioRef, setIsAudioBlocked, setAudioNotice })

  return {
    notificationAudioRef,
    audioNotice,
    setAudioNotice,
    isAudioBlocked,
    setIsAudioBlocked,
    unlockAudio,
  }
}
