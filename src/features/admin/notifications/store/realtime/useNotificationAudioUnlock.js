import { useEffect } from 'react'
import notificationSound from '../../../../../assets/mixkit-long-pop-2358.wav'

/**
 * Creates the audio element and installs the first-interaction autoplay unlock
 * listeners (removed once unlocked or on unmount).
 */
export function useNotificationAudioUnlock({ notificationAudioRef, setIsAudioBlocked, setAudioNotice }) {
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
    // Stable ref/setter props from the parent hook; mount-once is intended.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
