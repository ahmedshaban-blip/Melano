import { useEffect, useState } from 'react'

/**
 * How long the toast stays on screen before it starts to leave.
 *
 * Long enough to read the longest message we actually raise — the cart's stock
 * errors carry two numbers and run ~59 characters, which is two to three lines
 * on a 320px phone — and short enough that it is gone before it becomes clutter
 * over the page. Matches the 3s the wishlist page has always used, so every
 * surface now agrees.
 */
export const TOAST_VISIBLE_MS = 3000

/** Duration of the leave animation; must match `melano-toast-slide-out`. */
export const TOAST_EXIT_MS = 220

/**
 * Shown whenever a request exceeds what is on the shelf.
 *
 * Shared by the cart's quantity stepper and the product page's, so the two
 * surfaces cannot phrase the same limit differently — the product page used to
 * silently clamp with no message at all while the cart raised this one.
 */
export const STOCK_EXCEEDED_MESSAGE = 'العدد المطلوب اكبر من المتوفر حاليا'

/**
 * Transient notice pinned to the viewport, owning its own lifecycle.
 *
 * The caller decides *whether* there is something to say (via `message`); this
 * component decides how long it lingers. A notice that stays until something
 * else replaces it ends up parked over the page — the cart used to clear its
 * error only on the next action, so a stock warning could sit there for good.
 * Centralising the timing keeps the cart, the wishlist and the product page
 * from drifting apart.
 *
 * The cycle is `visible → leaving → gone`, on two timers. `gone` unmounts the
 * node: leaving it mounted at `opacity: 0` would keep an invisible
 * `role="alert"` in the tree for a screen reader to announce, and add another
 * on every re-trigger.
 *
 * `showKey` exists because the text alone cannot identify a new showing — a
 * repeated stock warning is a byte-identical string. A caller bumps it to force
 * the notice back after `gone`.
 */
export function Toast({ type = 'success', message, duration = TOAST_VISIBLE_MS, showKey = 0 }) {
  const hasMessage = Boolean(message)

  // Which showing the timers below belong to. Kept in state (not a ref) so the
  // reset below is React's supported "adjust state during render when props
  // change" pattern rather than a mutation during render.
  const [showing, setShowing] = useState({ message, showKey })
  const [phase, setPhase] = useState('visible')

  // Adopt a newly supplied message, or a caller-forced repeat. Runs during
  // render so the toast never paints a frame of the previous cycle's phase.
  if (hasMessage && (showing.message !== message || showing.showKey !== showKey)) {
    setShowing({ message, showKey })
    setPhase('visible')
  }

  useEffect(() => {
    if (!hasMessage || phase !== 'visible') return undefined

    const hideTimer = setTimeout(() => setPhase('leaving'), duration)
    return () => clearTimeout(hideTimer)
  }, [hasMessage, phase, duration, showing])

  useEffect(() => {
    if (phase !== 'leaving') return undefined

    const removeTimer = setTimeout(() => setPhase('gone'), TOAST_EXIT_MS)
    return () => clearTimeout(removeTimer)
  }, [phase, showing])

  if (!hasMessage || phase === 'gone') return null

  const isError = type === 'error'
  const isLeaving = phase === 'leaving'

  return (
    <div
      className={`melano-toast${isError ? ' melano-toast--error' : ''}${isLeaving ? ' melano-toast--leaving' : ''}`}
      role="alert"
    >
      <span className="material-symbols-outlined melano-toast__icon">
        {isError ? 'error' : 'check_circle'}
      </span>
      <span className="melano-toast__text">{message}</span>
    </div>
  )
}
