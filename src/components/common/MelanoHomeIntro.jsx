import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

const INTRO_VISIBLE_MS = 600

export default function MelanoHomeIntro({ onComplete }) {
    const [isVisible, setIsVisible] = useState(true)
    const reduceMotion = useReducedMotion()

    useEffect(() => {
        const hideTimer = window.setTimeout(() => setIsVisible(false), INTRO_VISIBLE_MS)

        return () => {
            window.clearTimeout(hideTimer)
        }
    }, [])

    const duration = reduceMotion ? 0.1 : 0.25
    const logoAnimation = reduceMotion
        ? { opacity: 1 }
        : { opacity: 1, scale: 1, y: 0 }

    return (
        <AnimatePresence onExitComplete={onComplete}>
            {isVisible ? (
                <motion.div
                    className="melano-home-intro"
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, pointerEvents: 'none' }}
                    transition={{ duration, ease: [0.16, 1, 0.3, 1] }}
                >
                    <motion.span
                        className="melano-home-intro__wordmark"
                        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
                        animate={logoAnimation}
                        transition={{ duration, ease: [0.16, 1, 0.3, 1] }}
                    >
                        Melano
                    </motion.span>
                </motion.div>
            ) : null}
        </AnimatePresence>
    )
}
