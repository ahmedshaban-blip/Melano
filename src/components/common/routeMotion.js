export const FULL_MOTION_DURATION_SECONDS = 0.25
export const REDUCED_MOTION_DURATION_SECONDS = 0.1

export function shouldPlayHomeIntro({ pathname, navigationType, previousPathname }) {
    return pathname === '/' && previousPathname !== '/' && navigationType !== 'POP'
}

export function getRouteTransition(reduceMotion) {
    const duration = reduceMotion
        ? REDUCED_MOTION_DURATION_SECONDS
        : FULL_MOTION_DURATION_SECONDS

    return {
        initial: reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 },
        animate: reduceMotion
            ? { opacity: 1, pointerEvents: 'auto' }
            : { opacity: 1, y: 0, pointerEvents: 'auto' },
        exit: reduceMotion
            ? { opacity: 0, pointerEvents: 'none' }
            : { opacity: 0, y: -8, pointerEvents: 'none' },
        transition: {
            duration,
            ease: [0.16, 1, 0.3, 1],
        },
    }
}
