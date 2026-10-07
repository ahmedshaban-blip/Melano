/* Bridge between the HTML home splash (index.html) and React.
 *
 * The splash is plain HTML/CSS so it paints with the first frame and its timing
 * runs on the compositor (see index.html). React only needs to know one thing:
 * when the fade STARTS, so the reveal gate can open and the hero's entrance plays
 * through the fade instead of behind an opaque overlay.
 *
 * A CSS `animationstart` event fires when an animation's delay ends, which for
 * `melano-splash-out` is exactly the start of the fade. Because the main thread
 * may be busy (or the bundle may arrive late), that event can fire before this
 * code subscribes; the current animation state is checked on subscription too.
 */

export const HOME_SPLASH_ID = 'melano-splash'
export const HOME_SPLASH_FADE = 'melano-splash-out'

/** Upper bound on how long React will keep the gate shut for the splash. */
const MAX_HOLD_MS = 1500

export function getHomeSplash() {
  if (typeof document === 'undefined') return null
  return document.getElementById(HOME_SPLASH_ID)
}

/** `true` while the splash element is on screen (it removes itself after the fade). */
export function isHomeSplashActive() {
  const splash = getHomeSplash()
  return Boolean(splash && splash.classList.contains('is-active'))
}

/** Whether the fade animation has already started (or finished). */
function hasFadeStarted(splash) {
  if (typeof splash.getAnimations !== 'function') return false
  const fade = splash.getAnimations().find((animation) => animation.animationName === HOME_SPLASH_FADE)
  if (!fade) return true // no fade running: nothing left to wait for
  if (fade.playState === 'finished') return true
  const delay = Number(fade.effect?.getTiming?.().delay) || 0
  return fade.currentTime != null && fade.currentTime >= delay
}

/**
 * Call `onFadeStart` once, when the splash starts fading (immediately, in a
 * microtask, if it already has or is gone). Returns an unsubscribe function.
 */
export function watchHomeSplashFade(onFadeStart) {
  let fired = false
  const fire = () => {
    if (fired) return
    fired = true
    onFadeStart()
  }

  const splash = getHomeSplash()
  if (!splash || !splash.isConnected || hasFadeStarted(splash)) {
    queueMicrotask(fire)
    return () => {
      fired = true
    }
  }

  const handleAnimation = (event) => {
    if (event.target === splash && event.animationName === HOME_SPLASH_FADE) fire()
  }
  splash.addEventListener('animationstart', handleAnimation)
  splash.addEventListener('animationend', handleAnimation)
  // Last line of defence (animations disabled, element styled away): never strand
  // the page behind a closed gate.
  const safety = window.setTimeout(fire, MAX_HOLD_MS)

  return () => {
    fired = true
    window.clearTimeout(safety)
    splash.removeEventListener('animationstart', handleAnimation)
    splash.removeEventListener('animationend', handleAnimation)
  }
}
