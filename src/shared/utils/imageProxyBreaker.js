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

const STORAGE_KEY = 'melano:wsrv-dead-hosts'
const MAX_TRACKED_HOSTS = 200

/** @type {Set<string> | null} */
let deadHosts = null

function loadDeadHosts() {
  if (deadHosts) return deadHosts
  deadHosts = new Set()
  try {
    const stored = globalThis.sessionStorage?.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed)) parsed.forEach((host) => typeof host === 'string' && deadHosts.add(host))
    }
  } catch {
    // Private-mode / disabled storage: an in-memory set is still useful.
  }
  return deadHosts
}

function persistDeadHosts() {
  try {
    const hosts = [...loadDeadHosts()]
    // Bound the set so a long session cannot grow it without limit.
    globalThis.sessionStorage?.setItem(STORAGE_KEY, JSON.stringify(hosts.slice(-MAX_TRACKED_HOSTS)))
  } catch {
    // Ignore storage failures; the in-memory set carries the session.
  }
}

/**
 * @param {string} host Hostname of the image ORIGIN (not the proxy).
 * @returns {boolean} True when wsrv has already failed for this host.
 */
export function isProxyHostDown(host) {
  if (!host) return false
  return loadDeadHosts().has(host.toLowerCase())
}

/**
 * Marks an origin host as permanently failed *through the proxy* for this
 * session. No-op for empty input or hosts already recorded.
 * @param {string} host
 * @returns {void}
 */
export function markProxyHostDown(host) {
  if (!host) return
  const normalized = host.toLowerCase()
  const hosts = loadDeadHosts()
  if (hosts.has(normalized)) return
  hosts.add(normalized)
  persistDeadHosts()
}

/**
 * Clears the breaker — used by tests and available for a future "retry proxy"
 * affordance.
 * @returns {void}
 */
export function resetProxyHosts() {
  deadHosts = new Set()
  try {
    globalThis.sessionStorage?.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage failures.
  }
}
