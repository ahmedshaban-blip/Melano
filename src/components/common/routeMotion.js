export const FULL_MOTION_DURATION_SECONDS = 0.25
export const REDUCED_MOTION_DURATION_SECONDS = 0.1
export const STOREFRONT_MOTION_DURATION_SECONDS = 0.4

export function shouldPlayHomeIntro({ pathname, navigationType, previousPathname }) {
    return pathname === '/' && previousPathname !== '/' && navigationType !== 'POP'
}

function isStorefrontPath(pathname) {
    return !pathname.startsWith('/admin') && !pathname.startsWith('/auth') && !pathname.startsWith('/checkout')
}

export function getRouteTransition(reduceMotion, pathname = '') {
    const duration = reduceMotion
        ? REDUCED_MOTION_DURATION_SECONDS
        : isStorefrontPath(pathname)
            ? STOREFRONT_MOTION_DURATION_SECONDS
            : FULL_MOTION_DURATION_SECONDS

    return {
        initial: reduceMotion ? { opacity: 0 } : { opacity: 0, y: isStorefrontPath(pathname) ? 18 : 12 },
        animate: reduceMotion
            ? { opacity: 1, pointerEvents: 'auto' }
            : { opacity: 1, y: 0, pointerEvents: 'auto' },
        exit: reduceMotion
            ? { opacity: 0, pointerEvents: 'none' }
            : { opacity: 0, y: isStorefrontPath(pathname) ? -12 : -8, pointerEvents: 'none' },
        transition: {
            duration,
            ease: [0.16, 1, 0.3, 1],
        },
    }
}
