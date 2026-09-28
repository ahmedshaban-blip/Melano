import { useEffect, useState } from 'react'

/* Scroll-linked parallax is the most expensive thing on the homepage for a phone.
   A paired A/B on a 4x-throttled Pixel 5 — same build, alternating runs so
   machine drift hits both arms equally — attributed to it 43% of all long tasks,
   28% of the frames slower than 50ms, and 20% of the worst single frame.

   What it buys is 140px of drift on a hero that is already a full viewport tall
   on a phone, i.e. the effect is least visible exactly where it costs most: a
   touch scroll moves past it faster than the eye can read it. So it is kept
   where it is legible and switched off on compact viewports and for
   `prefers-reduced-motion`.

   This is NOT the reveal entrance. Entrance animations are gated by the reveal
   gate and `useInView` rather than by scroll position, and they still run
   everywhere. */
const COMPACT_QUERY = '(max-width: 768px)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function readPreference() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
  return (
    !window.matchMedia(COMPACT_QUERY).matches &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches
  )
}

/**
 * `true` when scroll-linked parallax should run on this device.
 *
 * Returns a constant on a device that cannot change viewport mid-session, and
 * updates on the real change events for the ones that can (rotating a tablet,
 * a user toggling reduced motion in OS settings).
 */
export function useScrollParallaxEnabled() {
  const [enabled, setEnabled] = useState(readPreference)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const queries = [window.matchMedia(COMPACT_QUERY), window.matchMedia(REDUCED_MOTION_QUERY)]
    const sync = () => setEnabled(!queries.some((query) => query.matches))

    for (const query of queries) query.addEventListener('change', sync)
    sync()

    return () => {
      for (const query of queries) query.removeEventListener('change', sync)
    }
  }, [])

  return enabled
}

export default useScrollParallaxEnabled
