// Configuration for the PWA install banner.
//
// The banner is a fixed overlay with an animated install button. Shown on a
// timer, it landed inside the home page's entrance animation on slow phones (the
// entrance can finish well after any fixed delay). It now appears only after the
// visitor's first interaction (scroll, tap or key), plus a short settle, so it can
// never compete with the first-load animation. Nothing about the install flow
// changes; only when it becomes visible.
export const AFTER_INTERACTION_DELAY_MS = 600

export const INTERACTION_EVENTS = ['scroll', 'pointerdown', 'touchstart', 'keydown']

export const DISMISS_DURATION_HOURS = 2 // Hide banner for 2 hours if dismissed

export const DISMISS_TIME_KEY = 'melano_pwa_dismissed_time'

export const INSTALLED_STATE_KEY = 'melano_pwa_installed'

export const INSTALLED_EXPIRY_DAYS = 30 // Re-show banner after 30 days in case the app was uninstalled

export const SUCCESS_MESSAGE_DURATION_MS = 2500

export const RECHECK_INSTALL_STATE_DELAY_MS = 1500