import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

const INTRO_VISIBLE_MS = 1100
const REDUCED_MOTION_VISIBLE_MS = 280

export default function MelanoHomeIntro({ onComplete }) {
    const [isVisible, setIsVisible] = useState(true)
    const reduceMotion = useReducedMotion()

    useEffect(() => {
        const hideTimer = window.setTimeout(
            () => setIsVisible(false),
            reduceMotion ? REDUCED_MOTION_VISIBLE_MS : INTRO_VISIBLE_MS,
        )

        return () => {
            window.clearTimeout(hideTimer)
        }
    }, [reduceMotion])

    const exitDuration = reduceMotion ? 0.12 : 0.35
    const logoAnimation = reduceMotion
        ? { opacity: 1 }
        : { opacity: 1, scale: 1, y: 0 }

    return (
        <AnimatePresence onExitComplete={onComplete}>
            {isVisible ? (
                <motion.div
                    className="melano-home-intro"
                    aria-hidden="true"
                    /* The splash covered the whole viewport with
                       `pointer-events: auto` for 1100ms + a 350ms exit, so any
                       scroll or tap in the first ~1.5s was swallowed — that
                       reads to the user as the page "lagging". It is purely
                       decorative, so it never needs to take input. */
                    style={{ pointerEvents: 'none' }}
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: exitDuration, ease: [0.16, 1, 0.3, 1] }}
                >
                    <div className="melano-home-intro__mark">
                        <motion.span
                            className="melano-home-intro__wordmark"
                            initial={reduceMotion ? false : { opacity: 0, scale: 0.97, y: 12 }}
                            animate={logoAnimation}
                            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                        >
                            Melano
                        </motion.span>
                        {!reduceMotion ? (
                            <motion.span
                                className="melano-home-intro__rule"
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ delay: 0.3, duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                            />
                        ) : null}
                    </div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    )
}
