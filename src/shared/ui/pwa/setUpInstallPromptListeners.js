import { SUCCESS_MESSAGE_DURATION_MS } from './constants.js'
import { createInstallPromptQueue } from './installPromptQueue.js'
import {
  clearInstalledFlag,
  isDismissedRecently,
  isInstalledFlagValid,
  isMobileDevice,
  isStandaloneDisplay,
  markInstalled,
} from './platform.js'

// Wire the install-prompt listeners for the life of one effect run. Returns the
// cleanup, or undefined when the banner does not apply at all.
export function setUpInstallPromptListeners({
  isIOSDevice,
  isAndroidChrome,
  setIsVisible,
  setDeferredPrompt,
  setShowManualInstallHint,
  setShowInstallSuccess,
  setGuideMode,
}) {
  // 1. Check if the user is using a mobile device
  if (!isMobileDevice()) return undefined

  // 2. Check if the app is already running in standalone mode (installed PWA)
  if (isStandaloneDisplay()) return undefined

  const { requestShow, cancelShow, cleanup } = createInstallPromptQueue(setIsVisible)

  // iOS Safari needs a custom install guide: iOS has no programmatic prompt.
  const canRequestShow = (isIOSDevice || isAndroidChrome) && !isInstalledFlagValid()
  if (canRequestShow && !isDismissedRecently()) requestShow()

  let successMessageTimer

  // For Android/Chrome and other supporting browsers
  const handleBeforeInstallPrompt = (e) => {
    // Prevent browser's default prompt mini-infobar
    e.preventDefault()

    cancelShow()

    // Save the event so it can be triggered later
    clearInstalledFlag()
    setDeferredPrompt(e)
    setShowManualInstallHint(false)
    setShowInstallSuccess(false)
    setIsVisible(false)

    // Delay showing the custom banner if not recently dismissed
    if (!isDismissedRecently()) requestShow()
  }

  const handleAppInstalled = () => {
    markInstalled()
    setIsVisible(false)
    setGuideMode(null)
    setDeferredPrompt(null)
    setShowManualInstallHint(false)
    setShowInstallSuccess(true)
    cancelShow()

    successMessageTimer = window.setTimeout(() => {
      setShowInstallSuccess(false)
    }, SUCCESS_MESSAGE_DURATION_MS)
  }

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  window.addEventListener('appinstalled', handleAppInstalled)

  // Cleanup listeners and timers
  return () => {
    cleanup()
    if (successMessageTimer) clearTimeout(successMessageTimer)
    window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.removeEventListener('appinstalled', handleAppInstalled)
  }
}
