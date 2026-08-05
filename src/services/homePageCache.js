const CACHE_TTL_MS = 5 * 60 * 1000

function readCache(key) {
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

function writeCache(key, cachedPayload) {
    try {
        window.localStorage.setItem(key, JSON.stringify({ value: cachedPayload, cachedAt: Date.now() }))
    } catch {
        // The home page remains functional when browser storage is unavailable.
    }
}

export async function staleWhileRevalidate({ key, fetcher, onUpdate }) {
    const cachedEntry = readCache(key)

    if (cachedEntry) {
        onUpdate(cachedEntry.value, { isFresh: Date.now() - cachedEntry.cachedAt < CACHE_TTL_MS })
    }

    try {
        const refreshedPayload = await fetcher()
        writeCache(key, refreshedPayload)
        onUpdate(refreshedPayload, { isFresh: true })
        return refreshedPayload
    } catch (error) {
        if (cachedEntry) return cachedEntry.value
        throw error
    }
}
