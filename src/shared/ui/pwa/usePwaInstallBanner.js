import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { handleInstallClick } from './handleInstallClick.js'
import {
  isAndroidChromeBrowser,
  isExcludedPath,
  isIOS,
  isSafariOnIOS,
  markDismissed,
} from './platform.js'
import { setUpInstallPromptListeners } from './setUpInstallPromptListeners.js'

// All PWA install-banner state and behaviour, so the component is pure render.
export function usePwaInstallBanner() {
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
    if (isExcluded) return undefined

    return setUpInstallPromptListeners({
      isIOSDevice,
      isAndroidChrome,
      setIsVisible,
      setDeferredPrompt,
      setShowManualInstallHint,
      setShowInstallSuccess,
      setGuideMode,
    })
  }, [isAndroidChrome, isExcluded, isIOSDevice])

  const onInstall = () => handleInstallClick({
    isIOSSafari,
    isIOSDevice,
    deferredPrompt,
    setGuideMode,
    setIsVisible,
    setShowManualInstallHint,
    setDeferredPrompt,
  })

  const onDismiss = () => {
    setIsVisible(false)
    markDismissed()
  }

  // Once they close the iOS guide, we dismiss the main banner for the configured duration
  const closeIosGuide = () => {
    setGuideMode(null)
    onDismiss()
  }

  return {
    isExcluded,
    isVisible,
    showInstallSuccess,
    showManualInstallHint,
    guideMode,
    onInstall,
    onDismiss,
    closeIosGuide,
  }
}
