// Per-host circuit breaker for the wsrv.nl image proxy.
//
// Why: wsrv.nl refuses some *healthy* origins outright (measured live from a
// single pass over the real catalogue: 7 of 150 images answered 404 through
// wsrv while the origin itself returned 200 image/* — taypharmacies.com,
// stuhm.com, assets.unileversolutions.com, …). Retrying wsrv for those on every
// card wastes a round trip each and, on a throttled line, turns into a visible
// delay before the raw-origin fallback wins anyway.
//
// So once wsrv has been seen to fail for an origin host, stop sending that host
// through the proxy for the rest of the session: go straight to the origin. A
// single failure is enough — the origin is the source of truth and the proxy's
// only job is optimization, which is worthless if it cannot fetch the bytes.
//
// State is module-level and mirrored into `sessionStorage`, so it survives
// client-side navigation and reloads but resets with the tab, and a transient
// wsrv outage does not permanently downgrade a host.
//
// Implementation lives in `proxyHostStore.js`; this file stays the stable entry.
export { isProxyHostDown, markProxyHostDown, resetProxyHosts } from './proxyHostStore.js'
