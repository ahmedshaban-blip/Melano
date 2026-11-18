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
