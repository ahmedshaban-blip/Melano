import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useLocation, useOutlet } from 'react-router-dom'
import { getRouteTransition } from './routeMotion.js'

export default function AppRouteTransition() {
    const location = useLocation()
    const outlet = useOutlet()
    const reduceMotion = useReducedMotion()
    const transition = getRouteTransition(reduceMotion, location.pathname)

    return (
        <AnimatePresence initial={false} mode="popLayout">
            <motion.main
                key={location.pathname}
                className="app-route-transition"
                {...transition}
            >
                {outlet}
            </motion.main>
        </AnimatePresence>
    )
}
