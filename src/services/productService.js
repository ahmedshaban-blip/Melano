import { supabase } from '../lib/supabaseClient.js'

const productImagesBucket = 'product-images'
const fallbackProductImageUrl = 'https://placehold.co/600x800/f7f0e3/735c00?text=Melano'

function numericField(inputValue) {
    if (inputValue === '' || inputValue === null || inputValue === undefined) {
        return null
    }

    return Number(inputValue)
}

function productStatus(productRow) {
    if (productRow.quantity === 0) {
        return 'نفد من المخزون'
    }

    if (productRow.quantity <= 10) {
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

function productInsertPayload(productForm, createdByUserId) {
    return {
        title: productForm.title.trim(),
        category: productForm.category,
        brand: productForm.brand,
        description: productForm.description.trim(),
        price: Number(productForm.price),
        original_price: numericField(productForm.originalPrice),
        quantity: Number(productForm.quantity || 0),
        sku: productForm.sku.trim() || null,
        collection: productForm.collection,
        status: productForm.status,
        tags: productForm.tags,
        image_urls: productForm.imageUrls,
        image_source_type: productForm.imageSourceType,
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
        sku: productForm.sku.trim() || null,
        collection: productForm.collection,
        status: productForm.status,
        tags: productForm.tags,
        image_urls: productForm.imageUrls,
        image_source_type: productForm.imageSourceType,
    }
}

async function currentUserId() {
    const { data: sessionUser, error: userError } = await supabase.auth.getUser()

    if (userError) {
        throw userError
    }

    return sessionUser.user?.id ?? null
}

export function productImageUrlFallback() {
    return fallbackProductImageUrl
}

export function formatCurrency(amount) {
    return new Intl.NumberFormat('ar-EG', {
        style: 'currency',
        currency: 'EGP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount)
}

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
    }
}

export function normalizeArabic(text) {
    if (!text) return ''
    return text
        .replace(/[\u064B-\u0652]/g, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي')
}

export async function searchProductsByTitle(searchTerm, { page = 0, pageSize = 10 } = {}) {
    const trimmed = searchTerm.trim()

    if (!trimmed) {
        return {
            products: [],
            hasMore: false,
        }
    }

    const normalizedSearchTerm = normalizeArabic(trimmed)
    const from = page * pageSize
    const to = from + pageSize - 1

    const { data: matchedProducts, error: searchError, count } = await supabase
        .from('products')
        .select('id, title, price, original_price, image_urls, status', { count: 'exact' })
        .eq('status', 'نشط')
        .ilike('searchable_title', `%${normalizedSearchTerm}%`)
        .order('title', { ascending: true })
        .range(from, to)

    if (searchError) {
        throw searchError
    }

    return {
        products: matchedProducts ?? [],
        hasMore: (count ?? 0) > to + 1,
    }
}

export function inventoryProductFromRow(productRow) {
    return {
        id: productRow.id,
        sku: productRow.sku,
        title: productRow.title,
        price: formatCurrency(Number(productRow.price)),
        priceRaw: Number(productRow.price),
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

export function productFormFromRow(productRow) {
    return {
        title: productRow.title || '',
        category: productRow.category || 'العناية بالبشرة',
        brand: productRow.brand || 'Milano Heritage',
        description: productRow.description || '',
        price: productRow.price ? String(productRow.price) : '',
        originalPrice: productRow.original_price ? String(productRow.original_price) : '',
        quantity: String(productRow.quantity ?? 0),
        sku: productRow.sku || '',
        collection: productRow.collection || 'مجموعة الصيف',
        status: productRow.status || 'نشط',
    }
}

export function dashboardProductFromRow(productRow) {
    const status = productStatus(productRow)

    return {
        id: productRow.id,
        sku: productRow.sku,
        title: productRow.title,
        price: formatCurrency(Number(productRow.price)),
        status,
        statusClass: status === 'مخزون منخفض' ? 'status-low' : 'status-available',
        actionText: status === 'مخزون منخفض' ? 'إعادة طلب المخزون' : 'مستويات المخزون',
        imageUrl: imageUrlFromProduct(productRow),
        quantity: productRow.quantity ?? 0,
    }
}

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

export async function createProduct(productForm) {
    const createdByUserId = await currentUserId()

    const { data: createdProduct, error: createError } = await supabase
        .from('products')
        .insert(productInsertPayload(productForm, createdByUserId))
        .select()
        .single()

    if (createError) {
        throw createError
    }

    return createdProduct
}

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

export async function updateProduct(productId, productForm) {
    const { data: updatedProduct, error: updateError } = await supabase
        .from('products')
        .update(productPayload(productForm))
        .eq('id', productId)
        .select()
        .single()

    if (updateError) {
        throw updateError
    }

    return updatedProduct
}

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

export async function activeProductRows() {
    const { data: activeProducts, error: listError } = await supabase
        .from('products')
        .select('*')
        .eq('status', 'نشط')
        .order('created_at', { ascending: false })

    if (listError) {
        throw listError
    }

    return activeProducts
}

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

export async function deleteProduct(productId) {
    const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)

    if (deleteError) {
        throw deleteError
    }
}

export async function fetchAllBrands() {
    const { data, error } = await supabase
        .from('products')
        .select('brand')
        .not('brand', 'is', null)
        .order('brand', { ascending: true })

    if (error) {
        throw error
    }

    // Deduplicate and sort
    const unique = [...new Set((data || []).map((row) => row.brand).filter(Boolean))].sort()
    return unique
}
