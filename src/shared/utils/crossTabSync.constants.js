// Minimal cross-tab messaging, so a change in one browser tab can update another
// tab of the same site without a page reload. See crossTabSync.js for the full
// rationale behind wrapping BroadcastChannel and the storage fallback.
export const CHANNEL_PREFIX = 'melano:sync:'
export const STORAGE_PREFIX = 'melano:sync-message:'

export function hasBroadcastChannel() {
    return typeof globalThis.BroadcastChannel === 'function'
}
