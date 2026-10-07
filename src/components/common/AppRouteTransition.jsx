import { useEffect } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { getRouteTransition } from './routeMotion.js'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js'
import {
    armRevealGateFallback,
    markRouteTransitionComplete,
    resetRevealGate,
} from '../../utils/revealGate.js'

function handleRouteEnterEnd(event) {
    // CSS animation events bubble up from descendants: only the route
    // element's own `app-route-enter` completion may open the reveal gate.
    if (event.target !== event.currentTarget) return
    markRouteTransitionComplete()
}

export default function AppRouteTransition() {
    const location = useLocation()
    const outlet = useOutlet()
    const reduceMotion = usePrefersReducedMotion()
    const transition = getRouteTransition(reduceMotion, location.pathname)
    const durationMs = Math.round(transition.transition.duration * 1000)
    // Reduced motion is opacity-only (routeMotion.js omits `y` there),
    // so the slide distance falls back to 0 for those users.
    const distancePx = transition.initial.y ?? 0

    // The reveal gate is re-armed on every navigation, then opened by the
    // entrance's own completion callback below. That replaces the ~20
    // per-element `setTimeout(400)` timers the storefront reveals used to own,
    // and it can no longer drift away from the real transition duration.
    useEffect(() => {
        resetRevealGate()
        return armRevealGateFallback(durationMs)
    }, [location.pathname, durationMs])

    return (
        <main
            key={location.pathname}
            className="app-route-transition"
            style={{
                '--app-route-duration': `${durationMs}ms`,
                '--app-route-distance': `${distancePx}px`,
            }}
            onAnimationEnd={handleRouteEnterEnd}
        >
            {outlet}
        </main>
    )
}
