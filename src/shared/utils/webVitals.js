/* Optional field-data hook: only active when VITE_RUM_ENDPOINT is configured.
   Sends one small beacon on hide/pagehide with the latest LCP, CLS and slowest
   event duration (INP proxy) so regressions are visible without a third-party SDK. */

export function initWebVitals() {
  const endpoint = import.meta.env?.VITE_RUM_ENDPOINT
  if (!endpoint || typeof window === 'undefined' || typeof PerformanceObserver !== 'function') return
  const metrics = { lcp: 0, cls: 0, inp: 0 }
  let sent = false
  const track = (type, onEntries, extra) => {
    try {
      new PerformanceObserver((list) => onEntries(list.getEntries())).observe({ type, buffered: true, ...extra })
    } catch {
      // Unsupported entry type on older browsers: ignore that metric.
    }
  }
  track('largest-contentful-paint', (entries) => {
    for (const entry of entries) metrics.lcp = entry.startTime
  })
  track('layout-shift', (entries) => {
    for (const entry of entries) if (!entry.hadRecentInput) metrics.cls += entry.value
  })
  track('event', (entries) => {
    for (const entry of entries) metrics.inp = Math.max(metrics.inp, entry.duration)
  }, { durationThreshold: 40 })

  const flush = () => {
    if (sent) return
    sent = true
    const body = JSON.stringify({
      lcp: Math.round(metrics.lcp),
      cls: Number(metrics.cls.toFixed(4)),
      inp: Math.round(metrics.inp),
      path: window.location.pathname,
    })
    if (navigator.sendBeacon) navigator.sendBeacon(endpoint, body)
    else fetch(endpoint, { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'application/json' } }).catch(() => {})
  }
  window.addEventListener('pagehide', flush, { once: true })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })
}
