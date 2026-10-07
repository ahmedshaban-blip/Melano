import { useEffect, useState } from 'react'

/**
 * `true` two animation frames after `enabled` first becomes true.
 *
 * Reveal entrances used to start on the same frame the reveal gate opened, which
 * is also the frame React commits the gate change and, on the homepage, lands
 * inside the long mount/hydration tasks. Waiting two frames lets a reveal start
 * on a clean frame instead of having its first frames swallowed by a long task.
 * Once open it stays open, so a reveal that re-enters is not delayed again.
 */
export function useFrameGate(enabled) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!enabled || open) return undefined

    let innerId = null
    const outerId = window.requestAnimationFrame(() => {
      innerId = window.requestAnimationFrame(() => setOpen(true))
    })

    return () => {
      window.cancelAnimationFrame(outerId)
      if (innerId !== null) window.cancelAnimationFrame(innerId)
    }
  }, [enabled, open])

  return enabled && open
}

export default useFrameGate
