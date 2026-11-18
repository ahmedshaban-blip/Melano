import { CHANNEL_PREFIX, STORAGE_PREFIX, hasBroadcastChannel } from './crossTabSync.constants.js'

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
