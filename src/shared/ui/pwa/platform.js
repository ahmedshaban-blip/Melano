import {
  DISMISS_DURATION_HOURS,
  DISMISS_TIME_KEY,
  INSTALLED_EXPIRY_DAYS,
  INSTALLED_STATE_KEY,
} from './constants.js'

const MOBILE_USER_AGENT_PATTERN =
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i

const IOS_USER_AGENT_PATTERN = /iPad|iPhone|iPod/
const IN_APP_BROWSER_PATTERN = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i
const ANDROID_OTHER_BROWSER_PATTERN = /EdgA|OPR|SamsungBrowser/i

// Routes where the banner must never appear (admin, checkout, auth screens).
export function isExcludedPath(pathname) {
  return pathname.startsWith('/admin') ||
    pathname.startsWith('/checkout') ||
    pathname === '/login' ||
    pathname === '/signup'
}

export function isMobileDevice() {
  return MOBILE_USER_AGENT_PATTERN.test(navigator.userAgent) ||
    (window.innerWidth <= 768)
}

export function isStandaloneDisplay() {
  return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
    || window.navigator.standalone === true
}

export function isInstalledFlagValid() {
  const stored = localStorage.getItem(INSTALLED_STATE_KEY)
  if (!stored) return false
  // Support legacy 'true' values by treating them as expired
  const ts = Number(stored)
  if (Number.isNaN(ts)) return false
  const expiryMs = INSTALLED_EXPIRY_DAYS * 24 * 60 * 60 * 1000
  return Date.now() - ts < expiryMs
}

export function isDismissedRecently() {
  const dismissedTime = localStorage.getItem(DISMISS_TIME_KEY)
  if (!dismissedTime) return false
  const durationMs = DISMISS_DURATION_HOURS * 60 * 60 * 1000
  return Date.now() - Number(dismissedTime) < durationMs
}

export function markInstalled() {
  localStorage.setItem(INSTALLED_STATE_KEY, Date.now().toString())
}

export function clearInstalledFlag() {
  localStorage.removeItem(INSTALLED_STATE_KEY)
}

export function markDismissed() {
  localStorage.setItem(DISMISS_TIME_KEY, Date.now().toString())
}

export function isIOS() {
  if (typeof window === 'undefined' || !navigator) return false

  return IOS_USER_AGENT_PATTERN.test(navigator.userAgent) && !window.MSStream
}

export function isSafariOnIOS() {
  if (!isIOS()) return false

  const userAgent = navigator.userAgent
  return /Safari/i.test(userAgent) && !IN_APP_BROWSER_PATTERN.test(userAgent)
}

export function isAndroidChromeBrowser() {
  if (typeof window === 'undefined' || !navigator) return false

  const userAgent = navigator.userAgent
  return /Android/i.test(userAgent) && /Chrome/i.test(userAgent) && !ANDROID_OTHER_BROWSER_PATTERN.test(userAgent)
}