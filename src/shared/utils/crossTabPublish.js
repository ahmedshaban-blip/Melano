import { CHANNEL_PREFIX, STORAGE_PREFIX, hasBroadcastChannel } from './crossTabSync.constants.js'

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
            // The `storage` event only fires when the stored value actually
            // changes, so pack a nonce alongside the payload: two identical fixes
            // in a row must still reach the other tab.
            globalThis.localStorage.setItem(
                STORAGE_PREFIX + name,
                JSON.stringify({ payload, nonce: Date.now() + Math.random() }),
            )
        } catch {
            // Storage full/disabled: cross-tab sync is best-effort only.
        }
    }
}
