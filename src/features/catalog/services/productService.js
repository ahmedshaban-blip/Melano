/**
 * Product data-access layer + pure view-model mappers.
 *
 * Reads hit the `products` table (admin lists use `select('*')`, storefront
 * search uses a narrow active-only projection with request de-duplication).
 * Image uploads go to the `product-images` storage bucket. Pure mappers
 * (`productCardFromRow`, `inventoryProductFromRow`, …) take a row and return
 * a render-ready view model. Row shapes: `src/types/database.d.ts`.
 *
 * @module services/productService
 */
import { supabase } from '../../../lib/supabaseClient.js'
import { productImageFallbackUrl } from '../../../shared/utils/productImageFallback.js'

const productImagesBucket = 'product-images'
const fallbackProductImageUrl = productImageFallbackUrl

/**
 * `<img onError>` handler that swaps a broken image for the bundled
 * unavailable-product placeholder (once per element).
 * @param {import('react').SyntheticEvent<HTMLImageElement>} event
 * @returns {void}
 */
export function handleProductImageError(event) {
    const fallback = fallbackProductImageUrl
    const target = event?.currentTarget
    if (!target || target.src?.endsWith(fallback) || target.dataset.melanoFallback === 'true') return
    target.dataset.melanoFallback = 'true'
    target.src = fallback
}

function numericField(inputValue) {
    if (inputValue === '' || inputValue === null || inputValue === undefined) {
        return null
    }

    return Number(inputValue)
}

function productStatus(productRow) {
    const minLevel = productRow.min_stock_level ?? 5
    if (productRow.quantity === 0) {
        return 'نفد من المخزون'
    }

    if (productRow.quantity <= minLevel) {
        return 'مخزون منخفض'
    }

    return 'متوفر'
}

function discountLabel(productRow) {
    if (!productRow.original_price || productRow.original_price <= productRow.price) {
        return '-'
    }

    const percentage = Math.round(((productRow.original_price - productRow.price) / productRow.original_price) * 100)
    return `${percentage}%`
}

function imageUrlFromProduct(productRow) {
    return productRow.image_urls?.[0] || fallbackProductImageUrl
}

function resolveImageSourceType(sourceType, imageUrls = []) {
    if (sourceType === 'upload' || (imageUrls && imageUrls[0] && imageUrls[0].includes('supabase.co'))) {
        return 'upload'
    }
    return 'external_url'
}

function productInsertPayload(productForm, createdByUserId) {
    return {
        title: productForm.title.trim(),
        category: productForm.category,
        brand: productForm.brand,
        description: productForm.description.trim(),
        price: Number(productForm.price),
        original_price: numericField(productForm.originalPrice),
        quantity: Number(productForm.quantity || 0),
        min_stock_level: Number(productForm.minStockLevel || 5),
        collection: productForm.collection,
        status: productForm.status,
        tags: productForm.tags || [],
        image_urls: productForm.imageUrls || [],
        image_source_type: resolveImageSourceType(productForm.imageSourceType, productForm.imageUrls),
        created_by: createdByUserId,
    }
}

function productPayload(productForm) {
    return {
        title: productForm.title.trim(),
        category: productForm.category,
        brand: productForm.brand,
        description: productForm.description.trim(),
        price: Number(productForm.price),
        original_price: numericField(productForm.originalPrice),
        quantity: Number(productForm.quantity || 0),
        min_stock_level: Number(productForm.minStockLevel || 5),
        collection: productForm.collection,
        status: productForm.status,
        tags: productForm.tags || [],
        image_urls: productForm.imageUrls || [],
        image_source_type: resolveImageSourceType(productForm.imageSourceType, productForm.imageUrls),
    }
}

async function currentUserId() {
    const { data: sessionUser, error: userError } = await supabase.auth.getUser()

    if (userError) {
        throw userError
    }

    return sessionUser.user?.id ?? null
}

/**
 * @returns {string} Public URL of the unavailable-product placeholder.
 */
export function productImageUrlFallback() {
    return fallbackProductImageUrl
}

/**
 * Formats an EGP amount in the `ar-EG` locale.
 * @param {number} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
    return new Intl.NumberFormat('ar-EG', {
        style: 'currency',
        currency: 'EGP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount)
}

/**
 * Maps a product row to the storefront card view model.
 * @param {import('../../../shared/types/database.js').ProductRow} productRow
 */
export function productCardFromRow(productRow) {
    const price = Number(productRow.price)
    const originalPrice = productRow.original_price ? Number(productRow.original_price) : null
    const hasDiscount = originalPrice && originalPrice > price

    return {
        id: productRow.id,
        brand: productRow.brand,
        title: productRow.title,
        price,
        originalPrice: hasDiscount ? originalPrice : null,
        imageUrl: imageUrlFromProduct(productRow),
        imageAlt: productRow.title,
        badge: productRow.tags?.[0] || null,
        description: productRow.description || null,
        discountPercent: hasDiscount ? Math.round(((originalPrice - price) / originalPrice) * 100) : null,
    }
}

/**
 * Strips Arabic diacritics and normalizes alef/hamza variants for search.
 * @param {string} text
 * @returns {string}
 */
export function normalizeArabic(text) {
    if (!text) return ''
    return text
        .replace(/[\u064B-\u0652]/g, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي')
        .trim()
}

function matchSearchField(value, normalizedQuery) {
    const normalizedValue = normalizeArabic(value)
    return normalizedValue.includes(normalizedQuery)
}

/**
 * Ranks products for a search term: in-stock first, then title > brand/
 * category > description matches, alphabetical within a rank.
 * @param {import('../../../shared/types/database.js').ProductRow[]} products
 * @param {string} searchTerm
 */
export function rankProductSearchResults(products, searchTerm) {
    const normalizedQuery = normalizeArabic(searchTerm)

    if (!normalizedQuery) return []

    return products
        .filter((product) => (
            matchSearchField(product.title, normalizedQuery)
            || matchSearchField(product.brand, normalizedQuery)
            || matchSearchField(product.category, normalizedQuery)
            || matchSearchField(product.description, normalizedQuery)
        ))
        .map((product) => {
            const titleMatch = matchSearchField(product.title, normalizedQuery)
            const brandOrCategoryMatch = matchSearchField(product.brand, normalizedQuery)
                || matchSearchField(product.category, normalizedQuery)
            const descriptionMatch = matchSearchField(product.description, normalizedQuery)

            return {
                ...product,
                searchRank: titleMatch ? 0 : brandOrCategoryMatch ? 1 : descriptionMatch ? 2 : 3,
                isOutOfStock: Number(product.quantity ?? 0) <= 0,
            }
        })
        .sort((first, second) => (
            Number(first.isOutOfStock) - Number(second.isOutOfStock)
            || first.searchRank - second.searchRank
            || first.title.localeCompare(second.title, 'ar')
        ))
}

/**
 * Builds nav autocomplete suggestions (products + distinct brands/categories).
 * @param {import('../../../shared/types/database.js').ProductRow[]} products
 * @param {string} searchTerm
 * @param {number} [limit=5]
 * @returns {{ products: import('../../../shared/types/database.js').ProductRow[], brands: string[], categories: string[] }}
 */
export function searchSuggestionsFromProducts(products, searchTerm, limit = 5) {
    const results = rankProductSearchResults(products, searchTerm)
    const normalizedQuery = normalizeArabic(searchTerm)
    const matchingValues = (field) => [...new Set(
        results
            .map((product) => product[field])
            .filter((value) => value && matchSearchField(value, normalizedQuery)),
    )].slice(0, limit)

    return {
        products: results.slice(0, limit),
        brands: matchingValues('brand'),
        categories: matchingValues('category'),
    }
}

/**
 * Searches active products by term (empty term returns `[]`).
 * @param {string} searchTerm
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow[]>}
 */
export async function searchProducts(searchTerm) {
    const trimmed = searchTerm.trim()
    if (!trimmed) return []

    const products = await activeProductRows()
    return rankProductSearchResults(products, trimmed)
}

/**
 * Paged variant of `searchProducts`.
 * @param {string} searchTerm
 * @param {{ page?: number, pageSize?: number }} [args={}]
 */
export async function searchProductsByTitle(searchTerm, { page = 0, pageSize = 10 } = {}) {
    const products = await searchProducts(searchTerm)
    const from = page * pageSize
    const pagedProducts = products.slice(from, from + pageSize)

    return {
        products: pagedProducts,
        hasMore: products.length > from + pageSize,
    }
}

/**
 * Maps a product row to the admin inventory-table view model.
 * @param {import('../../../shared/types/database.js').ProductRow} productRow
 */
export function inventoryProductFromRow(productRow) {
    const originalPrice = productRow.original_price ? Number(productRow.original_price) : null
    const previousDiscountPrice = productRow.previous_discounted_price ? Number(productRow.previous_discounted_price) : null
    const currentPrice = Number(productRow.price)
    const hasDiscount = Boolean(originalPrice && originalPrice > currentPrice)
    const canReapplyDiscount = Boolean(!hasDiscount && previousDiscountPrice && previousDiscountPrice < currentPrice)

    return {
        id: productRow.id,
        title: productRow.title,
        price: formatCurrency(currentPrice),
        priceRaw: currentPrice,
        originalPrice: originalPrice,
        originalPriceFormatted: originalPrice ? formatCurrency(originalPrice) : null,
        previousDiscountPrice: previousDiscountPrice,
        previousDiscountPriceFormatted: previousDiscountPrice ? formatCurrency(previousDiscountPrice) : null,
        canReapplyDiscount: canReapplyDiscount,
        discount: discountLabel(productRow),
        brand: productRow.brand,
        category: productRow.category,
        status: productStatus(productRow),
        imageUrl: imageUrlFromProduct(productRow),
        isNew: new Date(productRow.created_at).getMonth() === new Date().getMonth(),
        rawStatus: productRow.status,
        quantity: productRow.quantity ?? 0,
    }
}

/**
 * Maps a product row to the admin product-form initial values.
 * @param {import('../../../shared/types/database.js').ProductRow} productRow
 */
export function productFormFromRow(productRow) {
    return {
        title: productRow.title || '',
        category: productRow.category || 'العناية بالبشرة',
        brand: productRow.brand || 'Milano Heritage',
        description: productRow.description || '',
        price: productRow.price ? String(productRow.price) : '',
        originalPrice: productRow.original_price ? String(productRow.original_price) : '',
        quantity: String(productRow.quantity ?? 0),
        minStockLevel: String(productRow.min_stock_level ?? 5),
        collection: productRow.collection || 'مجموعة الصيف',
        status: productRow.status || 'نشط',
    }
}

/**
 * Maps a product row to the admin dashboard spotlight view model.
 * @param {import('../../../shared/types/database.js').ProductRow} productRow
 */
export function dashboardProductFromRow(productRow) {
    const status = productStatus(productRow)

    return {
        id: productRow.id,
        title: productRow.title,
        price: formatCurrency(Number(productRow.price)),
        status,
        statusClass: status === 'مخزون منخفض' ? 'status-low' : 'status-available',
        actionText: status === 'مخزون منخفض' ? 'إعادة طلب المخزون' : 'مستويات المخزون',
        imageUrl: imageUrlFromProduct(productRow),
        quantity: productRow.quantity ?? 0,
    }
}

/**
 * Uploads an image to the `product-images` bucket and returns its public URL.
 * @param {File} imageFile
 * @returns {Promise<string>}
 */
export async function uploadedProductImageUrl(imageFile) {
    const fileExtension = imageFile.name.split('.').pop()
    const imagePath = `${crypto.randomUUID()}.${fileExtension}`

    const { data: uploadedImage, error: uploadError } = await supabase.storage
        .from(productImagesBucket)
        .upload(imagePath, imageFile, {
            cacheControl: '3600',
            upsert: false,
        })

    if (uploadError) {
        throw uploadError
    }

    const { data: publicImage } = supabase.storage
        .from(productImagesBucket)
        .getPublicUrl(uploadedImage.path)

    return publicImage.publicUrl
}

/**
 * Creates a product (admin). Retries without `min_stock_level` for schemas
 * that predate that column.
 * @param {object} productForm Validated admin product form.
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow>}
 */
export async function createProduct(productForm) {
    const createdByUserId = await currentUserId()
    const payload = productInsertPayload(productForm, createdByUserId)

    let { data: createdProduct, error: createError } = await supabase
        .from('products')
        .insert(payload)
        .select()
        .single()

    if (createError && (createError.message?.includes('min_stock_level') || createError.code === 'PGRST204' || createError.status === 400)) {
        delete payload.min_stock_level
        const retry = await supabase
            .from('products')
            .insert(payload)
            .select()
            .single()
        createdProduct = retry.data
        createError = retry.error
    }

    if (createError) {
        throw createError
    }

    return createdProduct
}

/**
 * Loads a single product row by id.
 * @param {string} productId
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow>}
 */
export async function productRow(productId) {
    const { data: product, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single()

    if (productError) {
        throw productError
    }

    return product
}

/**
 * Updates a product (admin), with the same `min_stock_level` retry as create.
 * @param {string} productId
 * @param {object} productForm Validated admin product form.
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow>}
 */
export async function updateProduct(productId, productForm) {
    const payload = productPayload(productForm)

    let { data: updatedProduct, error: updateError } = await supabase
        .from('products')
        .update(payload)
        .eq('id', productId)
        .select()
        .single()

    if (updateError && (updateError.message?.includes('min_stock_level') || updateError.code === 'PGRST204' || updateError.status === 400)) {
        delete payload.min_stock_level
        const retry = await supabase
            .from('products')
            .update(payload)
            .eq('id', productId)
            .select()
            .single()
        updatedProduct = retry.data
        updateError = retry.error
    }

    if (updateError) {
        throw updateError
    }

    return updatedProduct
}

/**
 * Loads all product rows, newest first (admin inventory).
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow[]>}
 */
export async function productRows() {
    const { data: productList, error: listError } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })

    if (listError) {
        throw listError
    }

    return productList
}

let inFlightActiveProductRows = null

/**
 * Loads active products on a narrow projection for the storefront.
 * Concurrent callers share one in-flight request (StrictMode-safe).
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow[]>}
 */
export async function activeProductRows() {
    // De-duplicated: concurrent callers (StrictMode double-mount, priming +
    // page load) share one request instead of firing the same query twice.
    if (inFlightActiveProductRows) return inFlightActiveProductRows

    inFlightActiveProductRows = (async () => {
        const { data: activeProducts, error: listError } = await supabase
            .from('products')
            .select('id,title,brand,category,description,price,original_price,quantity,tags,image_urls,created_at')
            .eq('status', 'نشط')
            .order('created_at', { ascending: false })

        if (listError) {
            throw listError
        }

        return activeProducts
    })()

    try {
        return await inFlightActiveProductRows
    } finally {
        inFlightActiveProductRows = null
    }
}

/**
 * Loads the 3 lowest-stock active products for the dashboard spotlight.
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow[]>}
 */
export async function dashboardProductRows() {
    const { data: spotlightProducts, error: listError } = await supabase
        .from('products')
        .select('*')
        .eq('status', 'نشط')
        .order('quantity', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(3)

    if (listError) {
        throw listError
    }

    return spotlightProducts
}

/**
 * Deletes a product (admin).
 * @param {string} productId
 * @returns {Promise<void>}
 */
export async function deleteProduct(productId) {
    const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)

    if (deleteError) {
        throw deleteError
    }
}

/**
 * Removes a discount: price returns to the original, the discounted price is
 * stashed in `previous_discounted_price` for one-click reapply.
 * @param {string} productId
 * @param {number | string} originalPrice
 * @param {number | string} currentDiscountPrice
 */
export async function resetProductDiscount(productId, originalPrice, currentDiscountPrice) {
    let numericPrice = typeof originalPrice === 'number' ? originalPrice : Number(originalPrice)
    let currentPriceVal = typeof currentDiscountPrice === 'number' ? currentDiscountPrice : Number(currentDiscountPrice)

    if (isNaN(numericPrice) || !numericPrice || isNaN(currentPriceVal) || !currentPriceVal) {
        const { data: prod, error: fetchErr } = await supabase
            .from('products')
            .select('price, original_price')
            .eq('id', productId)
            .single()

        if (fetchErr || !prod?.original_price) {
            throw new Error(fetchErr?.message || 'تعذر تحديد السعر الأصلي للمنتج.')
        }
        numericPrice = Number(prod.original_price)
        currentPriceVal = Number(prod.price)
    }

    const updatePayload = {
        price: numericPrice,
        original_price: null,
        previous_discounted_price: currentPriceVal,
    }

    let { data: updatedProduct, error } = await supabase
        .from('products')
        .update(updatePayload)
        .eq('id', productId)
        .select()
        .single()

    if (error && error.message?.includes('previous_discounted_price')) {
        delete updatePayload.previous_discounted_price
        const retry = await supabase
            .from('products')
            .update(updatePayload)
            .eq('id', productId)
            .select()
            .single()
        updatedProduct = retry.data
        error = retry.error
    }

    if (error) {
        throw error
    }

    return updatedProduct
}

/**
 * Reapplies a previously reset discount from `previous_discounted_price`.
 * @param {string} productId
 * @param {number | string} previousDiscountPrice
 * @param {number | string} currentPrice
 */
export async function reapplyProductDiscount(productId, previousDiscountPrice, currentPrice) {
    let targetPrice = typeof previousDiscountPrice === 'number' ? previousDiscountPrice : Number(previousDiscountPrice)
    let baselinePrice = typeof currentPrice === 'number' ? currentPrice : Number(currentPrice)

    if (isNaN(targetPrice) || !targetPrice || isNaN(baselinePrice) || !baselinePrice) {
        const { data: prod, error: fetchErr } = await supabase
            .from('products')
            .select('price, previous_discounted_price')
            .eq('id', productId)
            .single()

        if (fetchErr || !prod?.previous_discounted_price) {
            throw new Error(fetchErr?.message || 'تعذر تحديد خصم المنتج السابق.')
        }
        targetPrice = Number(prod.previous_discounted_price)
        baselinePrice = Number(prod.price)
    }

    const updatePayload = {
        price: targetPrice,
        original_price: baselinePrice,
        previous_discounted_price: null,
    }

    let { data: updatedProduct, error } = await supabase
        .from('products')
        .update(updatePayload)
        .eq('id', productId)
        .select()
        .single()

    if (error && error.message?.includes('previous_discounted_price')) {
        delete updatePayload.previous_discounted_price
        const retry = await supabase
            .from('products')
            .update(updatePayload)
            .eq('id', productId)
            .select()
            .single()
        updatedProduct = retry.data
        error = retry.error
    }

    if (error) {
        throw error
    }

    return updatedProduct
}

/**
 * Applies a percentage discount across products (original preserved for undo).
 * @param {string[]} productIds
 * @param {number} percentage
 * @returns {Promise<void>}
 */
export async function applyBulkDiscount(productIds, percentage) {
    if (!productIds || productIds.length === 0) return

    const { data: targetProducts, error: fetchError } = await supabase
        .from('products')
        .select('id, price, original_price')
        .in('id', productIds)

    if (fetchError) {
        throw fetchError
    }

    const updates = targetProducts.map((p) => {
        const basePrice = p.original_price ? Number(p.original_price) : Number(p.price)
        const discountedPrice = Math.max(1, Math.round(basePrice * (1 - percentage / 100)))
        return {
            id: p.id,
            price: discountedPrice,
            original_price: basePrice,
        }
    })

    const updatePromises = updates.map((u) =>
        supabase
            .from('products')
            .update({ price: u.price, original_price: u.original_price })
            .eq('id', u.id)
    )

    const results = await Promise.all(updatePromises)
    const firstError = results.find((r) => r.error)?.error
    if (firstError) {
        throw firstError
    }
}

/**
 * Clears discounts set by `applyBulkDiscount` (price returns to original).
 * @param {string[]} productIds
 * @returns {Promise<void>}
 */
export async function clearBulkDiscounts(productIds) {
    if (!productIds || productIds.length === 0) return

    const { data: targetProducts, error: fetchError } = await supabase
        .from('products')
        .select('id, price, original_price')
        .in('id', productIds)
        .not('original_price', 'is', null)

    if (fetchError) {
        throw fetchError
    }

    if (!targetProducts || targetProducts.length === 0) return

    const updatePromises = targetProducts.map((p) =>
        supabase
            .from('products')
            .update({ price: Number(p.original_price), original_price: null })
            .eq('id', p.id)
    )

    const results = await Promise.all(updatePromises)
    const firstError = results.find((r) => r.error)?.error
    if (firstError) {
        throw firstError
    }
}

/**
 * Sets a single product's discount price, keeping `original_price` only when
 * it is genuinely above the new price.
 * @param {string} productId
 * @param {number | string} newPrice
 * @param {number | string | null} originalPrice
 */
export async function updateProductDiscount(productId, newPrice, originalPrice) {
    const priceVal = Number(newPrice)
    const origPriceVal = originalPrice ? Number(originalPrice) : null

    const payload = {
        price: priceVal,
        original_price: (origPriceVal && origPriceVal > priceVal) ? origPriceVal : null,
        previous_discounted_price: null,
    }

    let { data: updatedProduct, error } = await supabase
        .from('products')
        .update(payload)
        .eq('id', productId)
        .select()
        .single()

    if (error && error.message?.includes('previous_discounted_price')) {
        delete payload.previous_discounted_price
        const retry = await supabase
            .from('products')
            .update(payload)
            .eq('id', productId)
            .select()
            .single()
        updatedProduct = retry.data
        error = retry.error
    }

    if (error) {
        throw error
    }

    return updatedProduct
}


