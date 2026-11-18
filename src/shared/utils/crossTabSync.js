// Minimal cross-tab messaging, so a change in one browser tab can update
// another tab of the same site without a page reload.
//
// Why hand-rolled: the project has no existing multi-tab primitive (no
// BroadcastChannel, no `storage` listener anywhere). This wraps the two native
// mechanisms behind one API so callers do not care which is available:
//
//   1. `BroadcastChannel` — same-origin tabs of the same browser, no size limit,
//      no serialisation surprises. Preferred.
//   2. `localStorage` `storage` events — a fallback for environments without
//      BroadcastChannel. The `storage` event only fires in OTHER tabs, which is
//      exactly the cross-tab semantics we want.
//
// Everything is same-browser only; nothing here crosses devices. Callers must
// therefore treat a message as an optimisation, never as the source of truth.

const CHANNEL_PREFIX = 'melano:sync:'
const STORAGE_PREFIX = 'melano:sync-message:'

function hasBroadcastChannel() {
  return typeof globalThis.BroadcastChannel === 'function'
}

/**
 * Subscribes to messages on a named channel.
 *
 * @param {string} name Channel name (e.g. `'product-image-fixed'`).
 * @param {(payload: any) => void} onMessage
 * @returns {() => void} Unsubscribe function.
 */
export function subscribeToChannel(name, onMessage) {
  if (typeof onMessage !== 'function') return () => {}

  const cleanups = []

  if (hasBroadcastChannel()) {
    try {
      const channel = new BroadcastChannel(CHANNEL_PREFIX + name)
      channel.onmessage = (event) => onMessage(event.data)
      cleanups.push(() => channel.close())
    } catch {
      // Some environments expose BroadcastChannel but throw on use (private
      // mode). Fall through to the storage listener below.
    }
  }

  if (typeof globalThis.addEventListener === 'function') {
    const storageKey = STORAGE_PREFIX + name
    const handler = (event) => {
      if (event.key !== storageKey || event.newValue == null) return
      try {
        const parsed = JSON.parse(event.newValue)
        onMessage(parsed && typeof parsed === 'object' && 'payload' in parsed ? parsed.payload : parsed)
      } catch {
        // Ignore messages we cannot parse rather than break the listener.
      }
    }
    globalThis.addEventListener('storage', handler)
    cleanups.push(() => globalThis.removeEventListener('storage', handler))
  }

  return () => cleanups.forEach((cleanup) => cleanup())
}

/**
 * Publishes a message on a named channel to every OTHER tab.
 *
 * @param {string} name Channel name.
 * @param {any} payload JSON-serialisable payload.
 * @returns {void}
 */
export function publishToChannel(name, payload) {
  if (hasBroadcastChannel()) {
    try {
      const channel = new BroadcastChannel(CHANNEL_PREFIX + name)
      channel.postMessage(payload)
      channel.close()
      return
    } catch {
      // Fall through to storage.
    }
  }

  if (typeof globalThis.localStorage !== 'undefined') {
    try {
      // The `storage` event only fires when the stored value actually changes,
      // so pack a nonce alongside the payload: two identical fixes in a row
      // must still reach the other tab.
      globalThis.localStorage.setItem(
        STORAGE_PREFIX + name,
        JSON.stringify({ payload, nonce: Date.now() + Math.random() }),
      )
    } catch {
      // Storage full/disabled: cross-tab sync is best-effort only.
    }
  }
}
