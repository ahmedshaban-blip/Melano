import { activeProductRows } from '../../catalog/index.js'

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

const ACTIVE_PRODUCTS_KEY = 'melano:home:active-products'

/**
 * The live promise for the active-product rows, and the last rows it resolved to.
 *
 * Why this exists
 * ---------------
 * `HomePage` used to start the Supabase read in its own mount effect. Measured on
 * the production build, that read lands *inside* the entrance window and its state
 * update is what the grids re-render against: blocking `*.supabase.co` moved the
 * splash-exit by 467ms and the worst frame of the whole load by 570ms. Nothing
 * about the data was slow - the problem was that it arrived while the page was
 * animating, so mounting the cards and starting their reveals happened on the same
 * frames as the hero's entrance.
 *
 * `primeActiveProducts()` is called from `main.jsx`, i.e. as the bundle loads,
 * in parallel with the route chunk instead of after it. `readPrimedProducts()`
 * lets `HomePage` initialise its state from whatever already arrived, so on a warm
 * cache (or a fast response) the grids are correct on the first render and the
 * entrance never gets a mid-flight re-render.
 *
 * `fetchActiveProducts()` de-duplicates: while a request is in flight, every caller
 * gets the same promise. Without that, priming and the page's own
 * stale-while-revalidate would fire the same query twice.
 */
let inFlightActiveProducts = null
let primedActiveProducts = null

/**
 * Start (or join) the active-product request. Called from `main.jsx`.
 * @returns {Promise<Array>} the product rows
 */
export function fetchActiveProducts() {
    if (inFlightActiveProducts) return inFlightActiveProducts

    inFlightActiveProducts = activeProductRows()
        .then((rows) => {
            primedActiveProducts = rows
            writeCache(ACTIVE_PRODUCTS_KEY, rows)
            return rows
        })
        .finally(() => {
            // Released on settle so a later mount still revalidates. The resolved
            // value is kept in `primedActiveProducts` for a synchronous read.
            inFlightActiveProducts = null
        })

    return inFlightActiveProducts
}

/**
 * Kick the request off before React mounts. Safe to call more than once.
 * @returns {Promise<Array>|null}
 */
export function primeActiveProducts() {
    // A cached response is already good enough to render from, and the page's own
    // revalidation will refresh it.
    const cached = readCache(ACTIVE_PRODUCTS_KEY)
    if (cached && Array.isArray(cached.value)) {
        primedActiveProducts = cached.value
        return Promise.resolve(cached.value)
    }

    return fetchActiveProducts().catch((error) => {
        // The page handles its own error state; priming is best-effort.
        console.error('Failed to prime home products:', error)
        return null
    })
}

/**
 * What has already arrived, synchronously, for a `useState` initialiser.
 * @returns {Array|null}
 */
export function readPrimedProducts() {
    return primedActiveProducts
}
