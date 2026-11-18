import { readCache, writeCache } from './homeCacheStorage.js'

const CACHE_TTL_MS = 5 * 60 * 1000

export async function staleWhileRevalidate({ key, fetcher, onUpdate }) {
    const cachedEntry = readCache(key)
    const isFresh = Boolean(cachedEntry) && Date.now() - cachedEntry.cachedAt < CACHE_TTL_MS

    if (cachedEntry) {
        onUpdate(cachedEntry.value, { isFresh })
    }

    /* Fresh data is final. Revalidating it anyway was a second identical request
       whose response re-rendered every product grid in the middle of the home
       page's entrance animation (measured: long tasks of 239ms and 255ms plus a
       182ms relayout inside the animation window). */
    if (isFresh) return cachedEntry.value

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
