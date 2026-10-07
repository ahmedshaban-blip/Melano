import { useEffect, useState } from 'react'

import { useRevealGate } from '../utils/revealGate.js'
import { usePrefersReducedMotion } from './usePrefersReducedMotion.js'

/* Below-fold home sections mount only after the hero entrance has settled.
 *
 * Measured on a 4x-throttled phone, mounting the whole page in one commit cost
 * a 1043ms task with an 884ms full-document relayout at ~2s — exactly while the
 * 1s hero entrance plays, so the entrance starved and jumped instead of gliding
 * (12fps in the animation window). With this, the opening commit is the hero
 * alone (~50 nodes); the rest mounts after the entrance is done. Placeholders
 * reserve the space meanwhile, and the swap happens before the visitor can
 * scroll there, so nothing visible moves (CLS stays 0).
 *
 * Timing: the gate opens when the splash starts fading; the entrance runs
 * HERO_ENTER_DELAY (0.15s) + HERO_DURATION (1s) + two staggers (0.18s).
 * SECTIONS_SETTLE_MS clears it with margin. Reduced motion shortens the
 * entrance to 0, so a short delay is enough there.
 */
export const SECTIONS_SETTLE_MS = 1500
const SECTIONS_SETTLE_REDUCED_MS = 300

export function useDeferredSections() {
  const gateOpen = useRevealGate()
  const reduceMotion = usePrefersReducedMotion()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!gateOpen || ready) return undefined
    const id = window.setTimeout(
      () => setReady(true),
      reduceMotion ? SECTIONS_SETTLE_REDUCED_MS : SECTIONS_SETTLE_MS,
    )
    return () => window.clearTimeout(id)
  }, [gateOpen, ready, reduceMotion])

  return ready
}

export default useDeferredSections
