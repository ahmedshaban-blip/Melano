import { useSyncExternalStore } from 'react'
import { clearRevealGateFallback } from './revealGateFallback.js'

// The remembered fact: the transition reported completion for this navigation.
// Whether the gate is open is DERIVED from it, not latched, so holds are
// order-independent — one taken *after* completion still closes the gate, which
// latching would ignore (the homepage mounts its outlet behind the splash).
let transitionComplete = false

// Owners that need the gate shut even after the transition finished (the home
// intro today). A Set so a hold is released by its owner; forceRevealGateOpen()
// clears it regardless, since a leaked hold would strand the page at opacity 0.
const holds = new Set()

const subscribers = new Set()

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

// Announce that the route transition finished; called by AppRouteTransition from
// the transition's `onAnimationComplete`. Idempotent per navigation.
export function markRouteTransitionComplete() {
    clearRevealGateFallback()
    if (transitionComplete) return
    transitionComplete = true
    notify()
}

// Keep the gate closed until `owner` releases it, transition finished or not.
export function holdRevealGate(owner) {
    holds.add(owner)
    notify()
}

// Drop a hold. If the transition had already completed the gate opens now — the
// entrance plays the moment the hiding hold is gone, not one navigation later.
export function releaseRevealGate(owner) {
    if (!holds.delete(owner)) return
    notify()
}

// Re-open the gate for the next navigation (called on location change, before
// the next transition starts playing).
export function resetRevealGate() {
    clearRevealGateFallback()
    if (!transitionComplete) return
    transitionComplete = false
    notify()
}

// `true` once the transition finished and no hold is active. A *gate*, not a
// delay: off-screen elements do not need it (useInView holds them hidden).
export function useRevealGate() {
    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

// Escape hatch for tests and reduced-motion rendering. Deliberately drops every
// hold: the last line of defence against a permanently invisible page.
export function forceRevealGateOpen() {
    clearRevealGateFallback()
    transitionComplete = true
    holds.clear()
    notify()
}
