export function readCache(key) {
    try {
        const cachedValue = window.localStorage.getItem(key)
        if (!cachedValue) return null

        const entry = JSON.parse(cachedValue)
        if (!entry || !('value' in entry) || typeof entry.cachedAt !== 'number') return null

        return entry
    } catch {
        return null
    }
}

export function writeCache(key, cachedPayload) {
    try {
        window.localStorage.setItem(key, JSON.stringify({ value: cachedPayload, cachedAt: Date.now() }))
    } catch {
        // The home page remains functional when browser storage is unavailable.
    }
}
