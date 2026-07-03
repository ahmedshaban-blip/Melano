import { useState, useEffect } from 'react'

// Configurations for easy customization
const SHOW_DELAY_MS = 5000 // 5 seconds delay before showing the banner
const DISMISS_DURATION_DAYS = 7 // Hide banner for 7 days if dismissed
const DISMISS_TIME_KEY = 'melano_pwa_dismissed_time'

export default function PWAInstallBanner() {
  const [isVisible, setIsVisible] = useState(false)
  const [showIosGuide, setShowIosGuide] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isIOSDevice] = useState(() => {
    if (typeof window === 'undefined' || !navigator) return false
    return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream
  })

  useEffect(() => {
    // 1. Check if the user is using a mobile device
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      || (window.innerWidth <= 768)
    if (!isMobile) return

    // 2. Check if the app is already running in standalone mode (installed PWA)
    const isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) 
      || window.navigator.standalone === true
    if (isStandalone) return

    // 3. Check if the banner was recently dismissed
    const dismissedTime = localStorage.getItem(DISMISS_TIME_KEY)
    if (dismissedTime) {
      const durationMs = DISMISS_DURATION_DAYS * 24 * 60 * 60 * 1000
      if (Date.now() - Number(dismissedTime) < durationMs) {
        return
      }
    }

    // For iOS Safari: Since it doesn't support 'beforeinstallprompt', we show the banner directly after the delay
    let iosTimer
    if (isIOSDevice) {
      iosTimer = setTimeout(() => {
        setIsVisible(true)
      }, SHOW_DELAY_MS)
    }

    // For Android/Chrome and other supporting browsers
    const handleBeforeInstallPrompt = (e) => {
      // Prevent browser's default prompt mini-infobar
      e.preventDefault()
      // Save the event so it can be triggered later
      setDeferredPrompt(e)
      
      // Delay showing the custom banner
      const androidTimer = setTimeout(() => {
        setIsVisible(true)
      }, SHOW_DELAY_MS)

      return () => clearTimeout(androidTimer)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    // Cleanup listeners and timers
    return () => {
      if (iosTimer) clearTimeout(iosTimer)
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [isIOSDevice])

  const handleInstallClick = async () => {
    if (isIOSDevice) {
      // iOS doesn't support programatic install, show the custom instructions overlay
      setShowIosGuide(true)
    } else if (deferredPrompt) {
      // Show browser's native install prompt
      deferredPrompt.prompt()
      // Wait for the user to respond to the prompt
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        console.log('User accepted the PWA install prompt')
        setIsVisible(false)
      } else {
        console.log('User dismissed the PWA install prompt')
      }
      // Reset the deferred prompt variable
      setDeferredPrompt(null)
    } else {
      // Fallback if beforeinstallprompt wasn't caught yet but user clicked install on Android
      // We can show a small message or guide
      alert('الرجاء استخدام خيار "إضافة إلى الشاشة الرئيسية" من قائمة خيارات متصفحك.')
    }
  }

  const handleDismiss = () => {
    setIsVisible(false)
    localStorage.setItem(DISMISS_TIME_KEY, Date.now().toString())
  }

  const closeIosGuide = () => {
    setShowIosGuide(false)
    handleDismiss() // Once they close the iOS guide, we dismiss the main banner for the configured duration
  }

  return (
    <>
      {/* Main Bottom Floating Banner */}
      <div className={`pwa-install-banner ${isVisible ? 'pwa-visible' : ''}`}>
        <div className="pwa-container">
          <img 
            src="/favicon.png" 
            alt="شعار ميلانو" 
            className="pwa-logo"
          />
          <div className="pwa-info">
            <h3>تطبيق متجر ميلانو</h3>
            <p>تسوق أسرع وروتين جمال مخصص بلمسة واحدة</p>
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
            <h3>تثبيت التطبيق على آيفون</h3>
            <button className="pwa-ios-close" onClick={closeIosGuide} aria-label="إغلاق">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="pwa-ios-appinfo">
            <img src="/favicon.png" alt="شعار ميلانو" />
            <h4>متجر ميلانو</h4>
            <p>ميلانو لمستحضرات التجميل الفاخرة</p>
          </div>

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

          <div className="pwa-ios-arrow">
            <span className="material-symbols-outlined">keyboard_double_arrow_down</span>
          </div>
        </div>
      </div>
    </>
  )
}
