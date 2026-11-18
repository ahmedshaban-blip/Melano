import { useEffect } from 'react'

// Watchdog for a dead PROXY only. When the source is served directly (no
// intermediary) there is nothing to swap away from: a slow origin is just a slow
// origin, and replacing it with the bundled placeholder after a few seconds would
// hide a perfectly good image. So the timer is armed only while the current
// source is the proxy. Each proxy failure re-arms it, walking onward to the raw
// origin and, if that also fails, the placeholder.
export function useDeadProxyWatchdog({ isActive, isSettledRef, imageRef, degradeSource, loadTimeoutMs }) {
  useEffect(() => {
    if (!isActive || !(loadTimeoutMs > 0)) return undefined

    isSettledRef.current = false
    const timer = setTimeout(() => {
      if (isSettledRef.current) return
      degradeSource(imageRef.current)
    }, loadTimeoutMs)

    return () => clearTimeout(timer)
  }, [degradeSource, isActive, loadTimeoutMs, imageRef, isSettledRef])
}
