import { RECHECK_INSTALL_STATE_DELAY_MS } from './constants.js'
import { isInstalledFlagValid } from './platform.js'
import { GUIDE_MODE_IOS_NON_SAFARI, GUIDE_MODE_IOS_SAFARI } from './PWAIosInstallGuide.jsx'

// The banner's install button, covering every platform path: iOS Safari and
// other iOS browsers (custom guides), a saved native prompt, or no prompt at all.
export async function handleInstallClick({
  isIOSSafari,
  isIOSDevice,
  deferredPrompt,
  setGuideMode,
  setIsVisible,
  setShowManualInstallHint,
  setDeferredPrompt,
}) {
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
