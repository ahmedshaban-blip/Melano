/**
 * Home-page data loading: a localStorage-backed stale-while-revalidate cache and
 * the active-product request primed from `main.jsx`.
 *
 * Split into focused modules — storage, the stale-while-revalidate path, and the
 * active-product promise — while this file stays the stable entry point every
 * importer already resolves as `../services/homePageCache.js`.
 *
 * The live promise for the active-product rows, and the last rows it resolved to.
 *
 * Why priming exists
 * ------------------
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
 *
 * @module services/homePageCache
 */
export { staleWhileRevalidate } from './homeStaleWhileRevalidate.js'
export {
    fetchActiveProducts,
    primeActiveProducts,
    readPrimedProducts,
} from './homeActiveProductsCache.js'
