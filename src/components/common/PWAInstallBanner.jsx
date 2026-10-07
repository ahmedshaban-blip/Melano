import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import '../../styles/pwa-banner.css'

// Configurations for easy customization
// The banner is a fixed overlay with an animated install button. Shown on a
// timer, it landed inside the home page's entrance animation on slow phones (the
// entrance can finish well after any fixed delay). It now appears only after the
// visitor's first interaction (scroll, tap or key), plus a short settle, so it can
// never compete with the first-load animation. Nothing about the install flow
// changes; only when it becomes visible.
const AFTER_INTERACTION_DELAY_MS = 600
const INTERACTION_EVENTS = ['scroll', 'pointerdown', 'touchstart', 'keydown']
const DISMISS_DURATION_HOURS = 2 // Hide banner for 2 hours if dismissed
const DISMISS_TIME_KEY = 'melano_pwa_dismissed_time'
const INSTALLED_STATE_KEY = 'melano_pwa_installed'
const INSTALLED_EXPIRY_DAYS = 30 // Re-show banner after 30 days in case the app was uninstalled
const SUCCESS_MESSAGE_DURATION_MS = 2500
const RECHECK_INSTALL_STATE_DELAY_MS = 1500

function isInstalledFlagValid() {
  const stored = localStorage.getItem(INSTALLED_STATE_KEY)
  if (!stored) return false
  // Support legacy 'true' values by treating them as expired
  const ts = Number(stored)
  if (Number.isNaN(ts)) return false
  const expiryMs = INSTALLED_EXPIRY_DAYS * 24 * 60 * 60 * 1000
  return Date.now() - ts < expiryMs
}

function isIOS() {
  if (typeof window === 'undefined' || !navigator) return false

  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream
}

function isSafariOnIOS() {
  if (!isIOS()) return false

  const userAgent = navigator.userAgent
  return /Safari/i.test(userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(userAgent)
}

function isAndroidChromeBrowser() {
  if (typeof window === 'undefined' || !navigator) return false

  const userAgent = navigator.userAgent
  return /Android/i.test(userAgent) && /Chrome/i.test(userAgent) && !/EdgA|OPR|SamsungBrowser/i.test(userAgent)
}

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
  const isExcluded = pathname.startsWith('/admin') ||
    pathname.startsWith('/checkout') ||
    pathname === '/login' ||
    pathname === '/signup'

  useEffect(() => {
    if (isExcluded) {
      return
    }

    // 1. Check if the user is using a mobile device
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      || (window.innerWidth <= 768)
    if (!isMobile) return

    // 2. Check if the app is already running in standalone mode (installed PWA)
    const isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
      || window.navigator.standalone === true

    if (isStandalone) return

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

    if (isIOSDevice && !isInstalled) {
      const dismissedTime = localStorage.getItem(DISMISS_TIME_KEY)
      let shouldShow = true
      if (dismissedTime) {
        const durationMs = DISMISS_DURATION_HOURS * 60 * 60 * 1000
        if (Date.now() - Number(dismissedTime) < durationMs) {
          shouldShow = false
        }
      }
      if (shouldShow) requestShow()
    }

    if (isAndroidChrome && !isInstalled) {
      const dismissedTime = localStorage.getItem(DISMISS_TIME_KEY)
      let shouldShow = true
      if (dismissedTime) {
        const durationMs = DISMISS_DURATION_HOURS * 60 * 60 * 1000
        if (Date.now() - Number(dismissedTime) < durationMs) {
          shouldShow = false
        }
      }
      if (shouldShow) requestShow()
    }

    // For Android/Chrome and other supporting browsers
    const handleBeforeInstallPrompt = (e) => {
      // Prevent browser's default prompt mini-infobar
      e.preventDefault()

      cancelShow()

      // Save the event so it can be triggered later
      localStorage.removeItem(INSTALLED_STATE_KEY)
      setDeferredPrompt(e)
      setShowManualInstallHint(false)
      setShowInstallSuccess(false)
      setIsVisible(false)

      // Delay showing the custom banner if not recently dismissed
      const dismissedTime = localStorage.getItem(DISMISS_TIME_KEY)
      let shouldShow = true
      if (dismissedTime) {
        const durationMs = DISMISS_DURATION_HOURS * 60 * 60 * 1000
        if (Date.now() - Number(dismissedTime) < durationMs) {
          shouldShow = false
        }
      }
      if (shouldShow) requestShow()
    }

    const handleAppInstalled = () => {
      localStorage.setItem(INSTALLED_STATE_KEY, Date.now().toString())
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
      setGuideMode('ios-safari')
      return
    }

    if (isIOSDevice) {
      setGuideMode('ios-non-safari')
      return
    } else if (deferredPrompt) {
      // Show browser's native install prompt
      deferredPrompt.prompt()
      // Wait for the user to respond to the prompt
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        console.log('User accepted the PWA install prompt')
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
        console.log('User dismissed the PWA install prompt')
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
    localStorage.setItem(DISMISS_TIME_KEY, Date.now().toString())
  }

  const closeIosGuide = () => {
    setGuideMode(null)
    handleDismiss() // Once they close the iOS guide, we dismiss the main banner for the configured duration
  }

  const showIosGuide = guideMode !== null

  if (isExcluded) {
    return null
  }

  return (
    <>
      {/* Main Bottom Floating Banner */}
      <div className={`pwa-install-banner ${isVisible ? 'pwa-visible' : ''}`}>
        <div className="pwa-container">
          <div className="pwa-logo-container">
            <img
              src="/favicon.png"
              alt="شعار ميلانو"
              className="pwa-logo"
            />
          </div>
          <div className="pwa-info">
            <h3>تطبيق متجر ميلانو</h3>
            <p>
              {showInstallSuccess
                ? 'تم تثبيت التطبيق بنجاح'
                : showManualInstallHint
                  ? 'إذا لم تظهر نافذة التثبيت، افتحي قائمة Chrome ثم اختاري تثبيت التطبيق أو Install app'
                  : 'تسوق أسرع وروتين جمال مخصص بلمسة واحدة'}
            </p>
          </div>
          <div className="pwa-actions">
            <button className="pwa-btn-install" onClick={handleInstallClick}>
              تثبيت
            </button>
            <button className="pwa-btn-close" onClick={handleDismiss} aria-label="إغلاق">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>
      </div>

      {/* iOS Step-by-Step Instruction Guide */}
      <div className={`pwa-ios-overlay ${showIosGuide ? 'ios-visible' : ''}`} onClick={closeIosGuide}>
        <div className="pwa-ios-sheet" onClick={(e) => e.stopPropagation()}>
          <div className="pwa-ios-header">
            <h3>{guideMode === 'ios-non-safari' ? 'افتحي الموقع في سفاري أولاً' : 'تثبيت التطبيق على آيفون'}</h3>
            <button className="pwa-ios-close" onClick={closeIosGuide} aria-label="إغلاق">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="pwa-ios-appinfo">
            <div className="pwa-logo-container">
              <img src="/favicon.png" alt="شعار ميلانو" className="pwa-logo" />
            </div>
            <h4>متجر ميلانو</h4>
            <p>ميلانو لمستحضرات التجميل الفاخرة</p>
          </div>

          {guideMode === 'ios-non-safari' ? (
            <div className="pwa-ios-steps">
              <div className="pwa-ios-step">
                <div className="step-number">١</div>
                <div className="step-text">
                  افتحي هذا الموقع في <strong>Safari</strong> لأن آيفون يسمح بإضافة التطبيق إلى الشاشة الرئيسية من سفاري فقط.
                </div>
              </div>
              <div className="pwa-ios-step">
                <div className="step-number">٢</div>
                <div className="step-text">
                  بعد فتح الموقع في سفاري، اضغطي مرة أخرى على زر <strong>تثبيت</strong> ليظهر لك دليل التثبيت.
                </div>
              </div>
            </div>
          ) : (
            <div className="pwa-ios-steps">
              <div className="pwa-ios-step">
                <div className="step-number">١</div>
                <div className="step-text">
                  اضغطي على زر <strong>المشاركة</strong>
                  <span className="ios-icon-inline">
                    <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>ios_share</span>
                  </span>
                  في شريط الأدوات السفلي لمتصفح سفاري.
                </div>
              </div>
              <div className="pwa-ios-step">
                <div className="step-number">٢</div>
                <div className="step-text">
                  مرري القائمة لأسفل ثم اضغطي على خيار <strong>إضافة إلى الصفحة الرئيسية</strong>
                  <span className="ios-icon-inline">
                    <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>add_box</span>
                  </span>
                  .
                </div>
              </div>
              <div className="pwa-ios-step">
                <div className="step-number">٣</div>
                <div className="step-text">
                  اضغطي على <strong>إضافة (Add)</strong> في الزاوية العلوية اليمنى لتأكيد التثبيت.
                </div>
              </div>
            </div>
          )}

          <div className="pwa-ios-arrow">
            <span className="material-symbols-outlined">keyboard_double_arrow_down</span>
          </div>
        </div>
      </div>
    </>
  )
}
