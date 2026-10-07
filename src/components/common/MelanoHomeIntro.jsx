import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'

/* Measured on the live site (mobile, 4x CPU throttle) the previous
   1100ms + 350ms was the single largest term in LCP. The chain, to the
   millisecond, was:

     3301ms  MelanoHomeIntro unmounted        <- RootLayout renders the intro
     3302ms  <h1> entered the DOM              INSTEAD of the route outlet, so
     3327ms  h1 present, computed opacity 0    nothing below could exist before
     3952ms  h1 first frame with opacity != 0  this moment
     4276ms  LCP

   The LCP element is a text node, so it cannot be reported until it is
   painted, and it could not be painted because it did not exist: the page
   was not mounted yet. Shortening the splash is therefore the only way to
   move LCP without changing what the user sees at the end. Fonts, hero
   images and the Supabase queries all warm up in that window too, which is
   why the second font-download wave used to start at 3754ms, after LCP. */
const INTRO_VISIBLE_MS = 500
const REDUCED_MOTION_VISIBLE_MS = 150

export default function MelanoHomeIntro({ onComplete, onExitStart }) {
    const [isVisible, setIsVisible] = useState(true)
    const reduceMotion = useReducedMotion()

    const hide = useCallback(() => setIsVisible(false), [])

    // Only the splash's own CSS hold ends it, not an animation bubbling up from a child.
    const handleAnimationEnd = useCallback((event) => {
        if (event.target === event.currentTarget) hide()
    }, [hide])

    /* The hold itself is a CSS animation on `.melano-home-intro` (base.css), so its
       duration cannot be stretched by a busy main thread. Measured before this: a
       500ms setTimeout rendered as a 1.2-2.7s hold, and every entrance on the page
       waits behind it. The CSS animation now drives the hold and `onAnimationEnd`
       below ends it; the timer is kept only as a safety net (environments where
       CSS animations never run, e.g. animations disabled). */
    useEffect(() => {
        const hideTimer = window.setTimeout(hide, reduceMotion ? REDUCED_MOTION_VISIBLE_MS : INTRO_VISIBLE_MS)

        return () => {
            window.clearTimeout(hideTimer)
        }
    }, [reduceMotion, hide])

    /* The exit starts the moment `isVisible` flips. AnimatePresence has no
       exit-start callback, so it is reported from here: the reveal gate opens on
       the first frame of the fade and the hero's entrance plays THROUGH it instead
       of starting on a screen that is still fully covered. */
    useEffect(() => {
        if (!isVisible) onExitStart?.()
    }, [isVisible, onExitStart])

    // The wordmark's own entrance is trimmed to match the shorter splash:
    // 0.55s + 0.3s delay used to outlast a 500ms hold, which meant the logo
    // was still travelling while the splash was already fading.
    const exitDuration = reduceMotion ? 0.1 : 0.25
    const logoAnimation = reduceMotion
        ? { opacity: 1 }
        : { opacity: 1, scale: 1, y: 0 }

    return (
        <AnimatePresence
            /* onExitComplete marks the intro done for RootLayout's own bookkeeping;
               the gate itself was already released when the exit started. */
            onExitComplete={onComplete}
        >
            {isVisible ? (
                <motion.div
                    className="melano-home-intro"
                    aria-hidden="true"
                    onAnimationEnd={handleAnimationEnd}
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
                            /* 0.34s, not the previous 0.55s: the splash now holds
                               for 500ms, and a 0.55s entrance finished *after* the
                               hold expired — the wordmark was still travelling when
                               the splash pulled it, which read as a freeze-frame
                               rather than a fade-out. The rule below is compressed
                               on the same ratio. */
                            transition={{ duration: reduceMotion ? 0 : 0.34, ease: [0.16, 1, 0.3, 1] }}
                        >
                            Melano
                        </motion.span>
                        {!reduceMotion ? (
                            <motion.span
                                className="melano-home-intro__rule"
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ delay: 0.16, duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                            />
                        ) : null}
                    </div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    )
}
