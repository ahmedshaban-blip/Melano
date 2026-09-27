/**
 * Reveal gate — a single source of truth for "the route transition has finished
 * playing, so scroll-reveal entrance animations may start".
 *
 * Why this exists
 * ---------------
 * Every scroll-reveal on the storefront used to own its own
 * `useState` + `useEffect` + `setTimeout(ROUTE_TRANSITION_MS)`. On the
 * homepage that is roughly twenty independent timers that all flip at the same
 * instant, each triggering its own state update and re-render, and — worse —
 * the duration was a hardcoded number that had already drifted away from the
 * real route-transition duration (450ms hardcoded vs 400ms actual).
 *
 * This module replaces the timers with a real signal: the route transition
 * itself announces completion via `markRouteTransitionComplete()`, and
 * `useRevealGate()` subscribes to it.
 *
 * Why a plain module store instead of React context:
 * the consumer count is high (every reveal on a page) but the update is a
 * single one-way transition (false -> true, once per navigation), so a
 * `useSyncExternalStore` over a module-level flag is both cheaper and simpler
 * than a provider, and it cannot be defeated by a component re-rendering in a
 * different order than its provider.
 */
import { useSyncExternalStore } from 'react'

let ready = false
const subscribers = new Set()

function subscribe(onStoreChange) {
    subscribers.add(onStoreChange)
    return () => {
        subscribers.delete(onStoreChange)
    }
}

function getSnapshot() {
    return ready
}

/**
 * Announce that the route transition has finished. Called by
 * `AppRouteTransition` from the transition's `onAnimationComplete`.
 *
 * Safe to call more than once: only the first call per navigation flips the
 * gate. `resetRevealGate()` puts it back to closed for the next navigation.
 */
export function markRouteTransitionComplete() {
    if (ready) return
    ready = true
    for (const notify of Array.from(subscribers)) notify()
}

/**
 * Re-open the gate for the next navigation. Called by `AppRouteTransition`
 * when the location changes, i.e. before the next transition starts playing.
 */
export function resetRevealGate() {
    if (!ready) return
    ready = false
    for (const notify of Array.from(subscribers)) notify()
}

/**
 * `true` once the route transition has finished playing.
 *
 * Consumers should treat this as a *gate*, not a delay: an element that is
 * already outside the viewport does not need it at all, because
 * `useInView` is holding it in its hidden state anyway. Only elements that are
 * on screen at mount — the hero, the first heading — actually wait on this.
 */
export function useRevealGate() {
    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

/**
 * Arm a safety net: if the route transition's `onAnimationComplete` never
 * fires (animations disabled at the OS/browser level, a dropped frame in a
 * background tab, a thrown error inside the outlet), the gate opens anyway
 * after `durationMs`. Without this, content would be stranded at `opacity: 0`
 * forever, which is a far worse failure than an animation that starts a frame
 * or two early.
 */
export function armRevealGateFallback(durationMs) {
    const delay = Math.max(0, Number(durationMs) || 0) + 250
    setTimeout(markRouteTransitionComplete, delay)
}

/**
 * Escape hatch for tests and for reduced-motion rendering, where waiting for a
 * transition that will effectively not run would strand content at opacity 0.
 */
export function forceRevealGateOpen() {
    markRouteTransitionComplete()
}
