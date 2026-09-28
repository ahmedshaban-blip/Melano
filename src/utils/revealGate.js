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

/**
 * The transition has reported completion for the current navigation. This is
 * the remembered fact; whether the gate is actually open is derived from it.
 * Deriving rather than latching is what makes holds order-independent: a hold
 * taken *after* the transition already completed still closes the gate, and
 * releasing it re-opens the gate immediately. Latching the open state instead
 * would silently ignore any hold registered after the first completion — which
 * is exactly what happens on the homepage, where the outlet mounts behind the
 * splash and the transition therefore completes before the hold's effect runs.
 */
let transitionComplete = false

/**
 * Owners that need the gate shut even though the transition has finished. The
 * home intro is the only one today: the splash covers the page for ~750ms while
 * the route transition finishes underneath it, and without a hold the entire
 * entrance choreography plays behind an opaque overlay.
 *
 * A Set, so a hold is released by whoever took it. `forceRevealGateOpen()`
 * clears it regardless, because a leaked hold would strand the page at
 * `opacity: 0` forever and that failure is worse than an early entrance.
 */
const holds = new Set()

let fallbackTimeoutId = null
const subscribers = new Set()

function clearRevealGateFallback() {
    if (fallbackTimeoutId === null) return
    window.clearTimeout(fallbackTimeoutId)
    fallbackTimeoutId = null
}

function computeOpen() {
    return transitionComplete && holds.size === 0
}

function notify() {
    for (const notifySubscriber of Array.from(subscribers)) notifySubscriber()
}

function subscribe(onStoreChange) {
    subscribers.add(onStoreChange)
    return () => {
        subscribers.delete(onStoreChange)
    }
}

function getSnapshot() {
    return computeOpen()
}

/**
 * Announce that the route transition has finished. Called by
 * `AppRouteTransition` from the transition's `onAnimationComplete`.
 *
 * Safe to call more than once: only the first call per navigation is
 * meaningful. `resetRevealGate()` puts it back for the next navigation.
 */
export function markRouteTransitionComplete() {
    clearRevealGateFallback()
    if (transitionComplete) return
    transitionComplete = true
    notify()
}

/**
 * Keep the gate closed until `owner` releases it, whether or not the route
 * transition has already completed.
 */
export function holdRevealGate(owner) {
    holds.add(owner)
    notify()
}

/**
 * Drop a hold taken by `holdRevealGate()`. If the route transition had already
 * completed, the gate opens now — so the entrance plays the moment the hold
 * that was hiding it is gone, not one navigation later.
 */
export function releaseRevealGate(owner) {
    if (!holds.delete(owner)) return
    notify()
}

/**
 * Re-open the gate for the next navigation. Called by `AppRouteTransition`
 * when the location changes, i.e. before the next transition starts playing.
 */
export function resetRevealGate() {
    clearRevealGateFallback()
    if (!transitionComplete) return
    transitionComplete = false
    notify()
}

/**
 * `true` once the route transition has finished playing and no hold is active.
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
    clearRevealGateFallback()
    const delay = Math.max(0, Number(durationMs) || 0) + 250
    fallbackTimeoutId = window.setTimeout(() => {
        fallbackTimeoutId = null
        markRouteTransitionComplete()
    }, delay)

    return clearRevealGateFallback
}

/**
 * Escape hatch for tests and for reduced-motion rendering, where waiting for a
 * transition that will effectively not run would strand content at opacity 0.
 * Deliberately drops every hold: this is the last line of defence against a
 * permanently invisible page.
 */
export function forceRevealGateOpen() {
    clearRevealGateFallback()
    transitionComplete = true
    holds.clear()
    notify()
}
