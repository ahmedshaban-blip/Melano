/**
 * SEO-friendly product URL slugs.
 *
 * Slugs keep Arabic letters and digits (readable in the browser address bar
 * and in Google results), strip diacritics/tatweel, and collapse every other
 * character run into a single dash. `slugifyProductTitle` is pure so the
 * one-off backfill script (scripts/) and the admin create mutation share the
 * exact same output for the same title.
 *
 * URL shape: `/product/<slug>` with `/product/<uuid>` still resolving — legacy
 * id links (old sitemap entries, old snapshots in carts) keep working and just
 * canonicalize to the slug URL.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Arabic harakat (fathatan..sukun), dagger alif, and tatweel carry no meaning
// in a slug and only make URLs longer.
const ARABIC_MARKS = /[\u064B-\u0652\u0670\u0640]/g

export function isProductUuid(value) {
    return UUID_RE.test(String(value ?? ''))
}

export function slugifyProductTitle(title) {
    return String(title ?? '')
        .normalize('NFKC')
        .toLowerCase()
        .replace(ARABIC_MARKS, '')
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60)
        .replace(/-+$/g, '')
}

/**
 * Stable per-product fallback when the title produces an empty slug (e.g. a
 * title made only of symbols): `p-` + first uuid block.
 */
export function fallbackProductSlug(id) {
    return `p-${String(id ?? '').split('-')[0] || 'item'}`
}

/**
 * Path of a product page from a product object (prefers its slug) or a bare id.
 * Objects without a slug (old cart snapshots, test fixtures) fall back to the
 * id URL, which the details route still resolves.
 */
export function productUrlPath(productOrId) {
    if (productOrId && typeof productOrId === 'object') {
        const { id, slug } = productOrId
        return `/product/${encodeURIComponent(slug || id)}`
    }
    return `/product/${encodeURIComponent(productOrId ?? '')}`
}

/** Absolute product URL for canonical / structured data. */
export function productAbsoluteUrl(productOrId, siteUrl) {
    return `${siteUrl}${productUrlPath(productOrId)}`
}
