function numericField(inputValue) {
    if (inputValue === '' || inputValue === null || inputValue === undefined) {
        return null
    }

    return Number(inputValue)
}

export function resolveImageSourceType(sourceType, imageUrls = []) {
    if (sourceType === 'upload' || (imageUrls && imageUrls[0] && imageUrls[0].includes('supabase.co'))) {
        return 'upload'
    }
    return 'external_url'
}

export function productInsertPayload(productForm, createdByUserId) {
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

export function productPayload(productForm) {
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
