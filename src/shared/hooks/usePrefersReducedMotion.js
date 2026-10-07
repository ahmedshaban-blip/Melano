import { useEffect, useState } from 'react'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function readPreference() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

/**
 * `true` when the user has asked the OS to reduce motion.
 *
 * This exists because CSS cannot cover it for animation libraries. The global
 * stylesheet (`base.css`) forces `transition-duration: 0.01ms !important` and
 * `animation-duration: 0.01ms !important` on every element, which covers CSS
 * transitions and keyframes — but Framer Motion writes inline styles from JS, so
 * its animations keep their real duration regardless. Anything Framer animates
 * has to ask this hook instead.
 *
 * OS-level changes fire a real `change` event, so toggling the setting while the
 * tab is open takes effect without a reload.
 */
export function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(readPreference)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const query = window.matchMedia(REDUCED_MOTION_QUERY)
    const sync = () => setPrefersReducedMotion(query.matches)

    query.addEventListener('change', sync)
    sync()

    return () => query.removeEventListener('change', sync)
  }, [])

  return prefersReducedMotion
}

export default usePrefersReducedMotion
