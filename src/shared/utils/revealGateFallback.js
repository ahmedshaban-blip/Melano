// Fallback timer for the reveal gate (see revealGate.js). Kept in its own module
// so the gate store can cancel the pending timer without a circular import.
let fallbackTimeoutId = null

// Cancel the pending safety-net timer, if any.
export function clearRevealGateFallback() {
    if (fallbackTimeoutId === null) return
    window.clearTimeout(fallbackTimeoutId)
    fallbackTimeoutId = null
}

// Safety net: if the route transition's `onAnimationComplete` never fires
// (animations disabled at the OS/browser level, a dropped frame in a background
// tab, a thrown error inside the outlet), the gate opens anyway after
// `durationMs` + a safety margin. Without it, content would be stranded at
// `opacity: 0` forever, which is a far worse failure than an animation that
// starts a frame or two early.
export function startRevealGateFallback(durationMs, onElapsed) {
    clearRevealGateFallback()
    const delay = Math.max(0, Number(durationMs) || 0) + 250
    fallbackTimeoutId = window.setTimeout(() => {
        fallbackTimeoutId = null
        onElapsed()
    }, delay)

    return clearRevealGateFallback
}
