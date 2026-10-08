import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import '../../styles/pwa-banner.css'
import {
  AFTER_INTERACTION_DELAY_MS,
  INTERACTION_EVENTS,
  RECHECK_INSTALL_STATE_DELAY_MS,
  SUCCESS_MESSAGE_DURATION_MS,
} from './pwa/constants.js'
import { PWAInstallBar } from './pwa/PWAInstallBar.jsx'
import {
  GUIDE_MODE_IOS_NON_SAFARI,
  GUIDE_MODE_IOS_SAFARI,
  PWAIosInstallGuide,
} from './pwa/PWAIosInstallGuide.jsx'
import {
  clearInstalledFlag,
  isAndroidChromeBrowser,
  isDismissedRecently,
  isExcludedPath,
  isInstalledFlagValid,
  isIOS,
  isMobileDevice,
  isSafariOnIOS,
  isStandaloneDisplay,
  markDismissed,
  markInstalled,
} from './pwa/platform.js'

export default function PWAInstallBanner() {
  const { pathname } = useLocation()

  const [isVisible, setIsVisible] = useState(false)
  const [guideMode, setGuideMode] = useState(null)
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showManualInstallHint, setShowManualInstallHint] = useState(false)
  const [showInstallSuccess, setShowInstallSuccess] = useState(false)
  const [isIOSDevice] = useState(() => isIOS())
  const [isIOSSafari] = useState(() => isSafariOnIOS())
  const [isAndroidChrome] = useState(() => isAndroidChromeBrowser())

  // Exclude banner on admin, checkout, login, and signup pages
  const isExcluded = isExcludedPath(pathname)

  useEffect(() => {
    if (isExcluded) {
      return
    }

    // 1. Check if the user is using a mobile device
    if (!isMobileDevice()) return

    // 2. Check if the app is already running in standalone mode (installed PWA)
    if (isStandaloneDisplay()) return

    let successMessageTimer
    let showTimer
    let hasInteracted = false
    let isShowPending = false

    const revealSoon = () => {
      clearTimeout(showTimer)
      showTimer = setTimeout(() => {
        setIsVisible(true)
      }, AFTER_INTERACTION_DELAY_MS)
    }

    // Ask for the banner: it appears after the first interaction (or soon, if
    // the visitor has already interacted).
    const requestShow = () => {
      if (hasInteracted) revealSoon()
      else isShowPending = true
    }

    const cancelShow = () => {
      isShowPending = false
      clearTimeout(showTimer)
    }

    const stopListeningForInteraction = () => {
      INTERACTION_EVENTS.forEach((type) => window.removeEventListener(type, handleFirstInteraction, true))
    }

    function handleFirstInteraction() {
      if (hasInteracted) return
      hasInteracted = true
      stopListeningForInteraction()
      if (isShowPending) revealSoon()
    }

    INTERACTION_EVENTS.forEach((type) => window.addEventListener(type, handleFirstInteraction, { capture: true, passive: true }))

    // For iOS Safari: show a custom install guide because iOS does not support programmatic install prompts.
    const isInstalled = isInstalledFlagValid()
    const canRequestShow = (isIOSDevice || isAndroidChrome) && !isInstalled

    if (canRequestShow && !isDismissedRecently()) requestShow()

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
      cancelShow()
      stopListeningForInteraction()
      if (successMessageTimer) clearTimeout(successMessageTimer)
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [isAndroidChrome, isExcluded, isIOSDevice])

  const handleInstallClick = async () => {
    if (isIOSSafari) {
      setGuideMode(GUIDE_MODE_IOS_SAFARI)
      return
    }

    if (isIOSDevice) {
      setGuideMode(GUIDE_MODE_IOS_NON_SAFARI)
      return
    } else if (deferredPrompt) {
      // Show browser's native install prompt
      deferredPrompt.prompt()
      // Wait for the user to respond to the prompt
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setIsVisible(false)

        window.setTimeout(() => {
          if (isInstalledFlagValid()) {
            setShowManualInstallHint(false)
            return
          }

          setShowManualInstallHint(true)
          setIsVisible(true)
        }, RECHECK_INSTALL_STATE_DELAY_MS)
      } else {
        setShowManualInstallHint(true)
        setIsVisible(true)
      }
      // Reset the deferred prompt variable
      setDeferredPrompt(null)
    } else {
      // No native prompt available — show manual install instructions
      setShowManualInstallHint(true)
      setIsVisible(true)
    }
  }

  const handleDismiss = () => {
    setIsVisible(false)
    markDismissed()
  }

  const closeIosGuide = () => {
    setGuideMode(null)
    handleDismiss() // Once they close the iOS guide, we dismiss the main banner for the configured duration
  }

  if (isExcluded) {
    return null
  }

  return (
    <>
      <PWAInstallBar
        isVisible={isVisible}
        showInstallSuccess={showInstallSuccess}
        showManualInstallHint={showManualInstallHint}
        onInstall={handleInstallClick}
        onDismiss={handleDismiss}
      />

      <PWAIosInstallGuide guideMode={guideMode} onClose={closeIosGuide} />
    </>
  )
}