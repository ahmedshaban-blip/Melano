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
const SECTION_PHASE_STEP_MS = 350

/* Returns a staggered phase (0 -> 3) so the below-fold sections mount across
   three small commits instead of one long task on the same frame. */
export function useDeferredSections() {
  const gateOpen = useRevealGate()
  const reduceMotion = usePrefersReducedMotion()
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (!gateOpen || phase >= 3) return undefined
    const delay = phase === 0
      ? (reduceMotion ? SECTIONS_SETTLE_REDUCED_MS : SECTIONS_SETTLE_MS)
      : (reduceMotion ? 100 : SECTION_PHASE_STEP_MS)
    const id = window.setTimeout(() => setPhase((current) => current + 1), delay)
    return () => window.clearTimeout(id)
  }, [gateOpen, phase, reduceMotion])

  return phase
}

export default useDeferredSections
