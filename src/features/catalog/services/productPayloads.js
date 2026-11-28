function numericField(inputValue) {
    if (inputValue === '' || inputValue === null || inputValue === undefined) {
        return null
    }

    return Number(inputValue)
}

// Empty/invalid input means "inherit the store-wide threshold", stored as null
// so the product keeps following settings.min_stock_level. Only an explicit
// integer >= 1 is pinned onto the product.
function minStockLevelPayload(inputValue) {
    if (inputValue === '' || inputValue === null || inputValue === undefined) {
        return null
    }

    const parsed = Number(inputValue)
    return Number.isInteger(parsed) && parsed >= 1 ? parsed : null
}

export function resolveImageSourceType(sourceType, imageUrls = []) {
    if (sourceType === 'upload' || (imageUrls && imageUrls[0] && imageUrls[0].includes('supabase.co'))) {
        return 'upload'
    }
    return 'external_url'
}

import { slugifyProductTitle } from '../../../shared/utils/productSlug.js'

export function productInsertPayload(productForm, createdByUserId) {
    return {
        title: productForm.title.trim(),
        // Stable SEO slug from the title; null lets the backfill-style fallback
        // (`p-<id>`) take over when the title has no usable characters.
        slug: slugifyProductTitle(productForm.title) || null,
        category: productForm.category,
        brand: productForm.brand,
        description: productForm.description.trim(),
        price: Number(productForm.price),
        original_price: numericField(productForm.originalPrice),
        quantity: Number(productForm.quantity || 0),
        min_stock_level: minStockLevelPayload(productForm.minStockLevel),
        collection: productForm.collection,
        status: productForm.status,
        tags: productForm.tags || [],
        image_urls: productForm.imageUrls || [],
        image_source_type: resolveImageSourceType(productForm.imageSourceType, productForm.imageUrls),
        created_by: createdByUserId,
    }
}

export function productPayload(productForm) {
    return {
        title: productForm.title.trim(),
        category: productForm.category,
        brand: productForm.brand,
        description: productForm.description.trim(),
        price: Number(productForm.price),
        original_price: numericField(productForm.originalPrice),
        quantity: Number(productForm.quantity || 0),
        min_stock_level: minStockLevelPayload(productForm.minStockLevel),
        collection: productForm.collection,
        status: productForm.status,
        tags: productForm.tags || [],
        image_urls: productForm.imageUrls || [],
        image_source_type: resolveImageSourceType(productForm.imageSourceType, productForm.imageUrls),
    }
}
