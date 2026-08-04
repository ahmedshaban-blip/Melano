import { describe, expect, it } from 'vitest'
import {
    FULL_MOTION_DURATION_SECONDS,
    REDUCED_MOTION_DURATION_SECONDS,
    STOREFRONT_MOTION_DURATION_SECONDS,
    getRouteTransition,
    shouldPlayHomeIntro,
} from './routeMotion.js'

describe('route motion policy', () => {
    it('animates only pathname route changes with an interactive incoming route', () => {
        const transition = getRouteTransition(false, '/')

        expect(transition.transition.duration).toBe(STOREFRONT_MOTION_DURATION_SECONDS)
        expect(transition.animate).toMatchObject({ opacity: 1, y: 0, pointerEvents: 'auto' })
        expect(transition.exit).toMatchObject({ opacity: 0, y: -12, pointerEvents: 'none' })
    })

    it('uses a short opacity-only transition when reduced motion is preferred', () => {
        const transition = getRouteTransition(true, '/')

        expect(transition.transition.duration).toBe(REDUCED_MOTION_DURATION_SECONDS)
        expect(transition.initial).toEqual({ opacity: 0 })
        expect(transition.animate).toEqual({ opacity: 1, pointerEvents: 'auto' })
        expect(transition.exit).toEqual({ opacity: 0, pointerEvents: 'none' })
    })

    it('keeps utilitarian route timing for admin, auth, and checkout surfaces', () => {
        expect(getRouteTransition(false, '/admin').transition.duration).toBe(FULL_MOTION_DURATION_SECONDS)
        expect(getRouteTransition(false, '/auth/login').transition.duration).toBe(FULL_MOTION_DURATION_SECONDS)
        expect(getRouteTransition(false, '/checkout/payment').transition.duration).toBe(FULL_MOTION_DURATION_SECONDS)
    })

    it('plays the home intro only after in-app navigation, never on history navigation', () => {
        expect(shouldPlayHomeIntro({ pathname: '/', previousPathname: '/collection', navigationType: 'PUSH' })).toBe(true)
        expect(shouldPlayHomeIntro({ pathname: '/', previousPathname: '/collection', navigationType: 'POP' })).toBe(false)
        expect(shouldPlayHomeIntro({ pathname: '/', previousPathname: '/', navigationType: 'PUSH' })).toBe(false)
        expect(shouldPlayHomeIntro({ pathname: '/collection', previousPathname: '/offers', navigationType: 'PUSH' })).toBe(false)
    })
})
