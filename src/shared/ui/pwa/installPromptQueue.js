import { AFTER_INTERACTION_DELAY_MS, INTERACTION_EVENTS } from './constants.js'

// The banner appears only after the visitor's first interaction (or, if they had
// already interacted, after a short settle) so it can never compete with the
// first-load animation. This owns those timers/listeners and hands back
// `requestShow` / `cancelShow` plus a cleanup.
export function createInstallPromptQueue(setIsVisible) {
  let showTimer
  let hasInteracted = false
  let isShowPending = false

  const revealSoon = () => {
    clearTimeout(showTimer)
    showTimer = setTimeout(() => {
      setIsVisible(true)
    }, AFTER_INTERACTION_DELAY_MS)
  }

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

  // Cleanup listeners and timers
  const cleanup = () => {
    cancelShow()
    stopListeningForInteraction()
  }

  return { requestShow, cancelShow, cleanup }
}
