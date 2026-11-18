/**
 * Reveal gate — a single source of truth for "the route transition has finished
 * playing, so scroll-reveal entrance animations may start".
 *
 * Why this exists
 * ---------------
 * Every scroll-reveal on the storefront used to own its own
 * `useState` + `useEffect` + `setTimeout(ROUTE_TRANSITION_MS)`. On the homepage
 * that is roughly twenty independent timers that all flip at the same instant,
 * each triggering its own re-render, and the duration was a hardcoded number
 * that had already drifted away from the real route-transition duration (450ms
 * hardcoded vs 400ms actual).
 *
 * This module replaces the timers with a real signal: the route transition
 * itself announces completion via `markRouteTransitionComplete()`, and
 * `useRevealGate()` subscribes to it.
 *
 * Why a plain module store instead of React context: the consumer count is high
 * (every reveal on a page) but the update is a single one-way transition
 * (false -> true, once per navigation), so a `useSyncExternalStore` over a
 * module-level flag is cheaper and simpler than a provider, and it cannot be
 * defeated by a component re-rendering in a different order than its provider.
 *
 * Implementation is split (state/store + fallback timer); this file stays the
 * stable entry point every importer already resolves.
 */
import { markRouteTransitionComplete } from './revealGateStore.js'
import { startRevealGateFallback } from './revealGateFallback.js'

export {
    holdRevealGate,
    markRouteTransitionComplete,
    releaseRevealGate,
    resetRevealGate,
    useRevealGate,
    forceRevealGateOpen,
} from './revealGateStore.js'

// Arm the safety net that opens the gate if `onAnimationComplete` never fires.
export function armRevealGateFallback(durationMs) {
    return startRevealGateFallback(durationMs, markRouteTransitionComplete)
}
