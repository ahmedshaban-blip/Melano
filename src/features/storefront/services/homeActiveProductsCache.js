import { activeProductRows } from '../../catalog/index.js'
import { readCache, writeCache } from './homeCacheStorage.js'

const ACTIVE_PRODUCTS_KEY = 'melano:home:active-products'

let inFlightActiveProducts = null
let primedActiveProducts = null

/**
 * Start (or join) the active-product request. Called from `main.jsx`.
 * @returns {Promise<Array>} the product rows
 */
export function fetchActiveProducts() {
    if (inFlightActiveProducts) return inFlightActiveProducts

    inFlightActiveProducts = activeProductRows({ compactForHome: true })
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
