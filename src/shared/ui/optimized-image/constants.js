export const FALLBACK_MARKER = 'data-melano-fallback'

// How long the wsrv.nl proxy may stay silent before the component gives up on
// it and moves down the chain (`optimized` -> `raw` -> `fallback`).
//
// Why a timer at all: a filtered/blocked proxy host (measured: `wsrv.nl` on an
// Egyptian ISP without VPN) does not answer with an error — it BLACKHOLES the
// connection, so the request hangs. A hung `<img>` fires neither `load` nor
// `error`, so `onError` never runs and the raw-origin fallback never happens:
// the cards stay blank. The watchdog makes a dead proxy a recoverable, bounded
// failure instead of a permanent blank.
//
// Only applies while the PROXY is the active source. With the proxy disabled
// (the default, see imageOptimizer.js) there is no intermediary, so no timer is
// armed and a slow origin is simply allowed to take its time.
//
// Tuned against measurement over the real catalogue through wsrv.nl (150 URLs,
// browser-like concurrency): p90 response 484ms, worst healthy response under
// 1.8s. 3.5s leaves a wide margin for a genuinely slow-but-working proxy while
// keeping the worst-case wait for a dead one short.
export const DEFAULT_LOAD_TIMEOUT_MS = 3500
