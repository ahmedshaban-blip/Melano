import { useEffect } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion'
import { useLocation, useOutlet } from 'react-router-dom'
import { getRouteTransition } from './routeMotion.js'
import { armRevealGateFallback, markRouteTransitionComplete, resetRevealGate } from '../../utils/revealGate.js'

export default function AppRouteTransition() {
    const location = useLocation()
    const outlet = useOutlet()
    const reduceMotion = useReducedMotion()
    const transition = getRouteTransition(reduceMotion, location.pathname)

    // The reveal gate is re-armed on every navigation, then opened by the
    // transition's own completion callback below. That replaces the ~20
    // per-element `setTimeout(400)` timers the storefront reveals used to own,
    // and it can no longer drift away from the real transition duration.
    useEffect(() => {
        resetRevealGate()
        return armRevealGateFallback(transition.duration * 1000)
    }, [location.pathname, transition.duration])

    return (
        <MotionConfig reducedMotion="user">
            <AnimatePresence mode="popLayout">
                <motion.main
                    key={location.pathname}
                    className="app-route-transition"
                    onAnimationComplete={markRouteTransitionComplete}
                    {...transition}
                >
                    {outlet}
                </motion.main>
            </AnimatePresence>
        </MotionConfig>
    )
}
