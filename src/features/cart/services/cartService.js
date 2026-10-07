/**
 * Cart + storefront settings data-access layer.
 *
 * All cart persistence goes through the `cart` table; storefront pricing
 * settings (`shipping_fee`, `cod_fee`, …) are read from `settings` via
 * `settingsService` (cached 5 minutes). Row shapes are documented in
 * `src/types/database.d.ts`.
 *
 * @module services/cartService
 */
import { supabase } from '../../../lib/supabaseClient.js'
import { getCustomerServiceWhatsApp, getSettingsByKeys } from '../../../shared/services/settingsService.js'
import { productImageUrlFallback } from '../../catalog/index.js'

/**
 * @param {import('../../../shared/types/database.js').CartRow} row
 * @returns {{ id: string, productId: string, quantity: number, selected: boolean, product: object | null }}
 */
function cartItemFromRow(row) {
    return {
        id: row.id,
        productId: row.product_id,
        quantity: row.quantity,
        selected: row.selected,
        product: row.products
            ? {
                id: row.products.id,
                title: row.products.title,
                brand: row.products.brand,
                price: Number(row.products.price),
                imageUrl: row.products.image_urls?.[0] || productImageUrlFallback(),
                imageAlt: row.products.title,
                quantity: Number(row.products.quantity || 0),
            }
            : null,
    }
}

/**
 * Loads the user's cart with joined product rows, newest first.
 * @param {string} userId
 * @returns {Promise<Array<{ id: string, productId: string, quantity: number, selected: boolean, product: object | null }>>}
 */
export async function fetchCartItems(userId) {
    const { data, error } = await supabase
        .from('cart')
        .select('*, products(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

    if (error) {
        throw error
    }

    return (data || []).map(cartItemFromRow)
}

/**
 * Adds a product to the cart (merging with an existing line). Validates the
 * product is active and that the merged quantity fits available stock.
 * @param {{ userId: string, productId: string, quantity?: number }} args
 * @throws {Error} When the product is unavailable or stock is exceeded.
 */
export async function addCartItem({ userId, productId, quantity = 1 }) {
    const { data: product, error: productError } = await supabase
        .from('products')
        .select('quantity, status')
        .eq('id', productId)
        .single()

    if (productError) {
        throw productError
    }

    if (!product || product.status !== 'نشط') {
        throw new Error('المنتج غير متوفر حالياً.')
    }

    if (product.quantity <= 0) {
        throw new Error('المنتج نفد من المخزون.')
    }

    const { data: existing, error: fetchError } = await supabase
        .from('cart')
        .select('id, quantity')
        .eq('user_id', userId)
        .eq('product_id', productId)
        .maybeSingle()

    if (fetchError) {
        throw fetchError
    }

    if (existing) {
        const targetQuantity = existing.quantity + quantity
        if (targetQuantity > product.quantity) {
            throw new Error(`الكمية الإجمالية في العربة (${targetQuantity}) تتجاوز المخزون المتاح (${product.quantity}).`)
        }

        const { data, error } = await supabase
            .from('cart')
            .update({ quantity: targetQuantity })
            .eq('id', existing.id)
            .select('*, products(*)')
            .single()

        if (error) {
            throw error
        }

        return cartItemFromRow(data)
    }

    if (quantity > product.quantity) {
        throw new Error(`الكمية المطلوبة (${quantity}) تتجاوز المخزون المتاح (${product.quantity}).`)
    }

    const { data, error } = await supabase
        .from('cart')
        .insert({
            user_id: userId,
            product_id: productId,
            quantity,
            selected: true,
        })
        .select('*, products(*)')
        .single()

    if (error) {
        throw error
    }

    return cartItemFromRow(data)
}

/**
 * Sets a cart line quantity (clamped to a minimum of 1).
 * @param {string} itemId Cart row id.
 * @param {number} quantity Desired quantity.
 */
export async function updateCartItemQuantity(itemId, quantity) {
    const safeQuantity = Math.max(1, quantity)

    const { data, error } = await supabase
        .from('cart')
        .update({ quantity: safeQuantity })
        .eq('id', itemId)
        .select('*, products(*)')
        .single()

    if (error) {
        throw error
    }

    return cartItemFromRow(data)
}

/**
 * Toggles whether a cart line is selected for checkout.
 * @param {string} itemId Cart row id.
 * @param {boolean} selected New selection state.
 */
export async function setCartItemSelection(itemId, selected) {
    const { data, error } = await supabase
        .from('cart')
        .update({ selected })
        .eq('id', itemId)
        .select('*, products(*)')
        .single()

    if (error) {
        throw error
    }

    return cartItemFromRow(data)
}

/**
 * Deletes a single cart line.
 * @param {string} itemId Cart row id.
 * @returns {Promise<string>} The deleted id.
 */
export async function removeCartItem(itemId) {
    const { error } = await supabase.from('cart').delete().eq('id', itemId)

    if (error) {
        throw error
    }

    return itemId
}

/**
 * Deletes all cart lines for a user (used after a successful order).
 * @param {string} userId
 * @returns {Promise<void>}
 */
export async function clearCart(userId) {
    const { error } = await supabase.from('cart').delete().eq('user_id', userId)

    if (error) {
        throw error
    }
}

/**
 * Storefront pricing settings used by cart/checkout math.
 * @returns {Promise<{ shippingFee: number, freeShippingThreshold: number, freeShippingActive: boolean }>}
 */
export async function fetchStorefrontSettings() {
    const values = await getSettingsByKeys(['shipping_fee', 'free_shipping_threshold', 'free_shipping_active'])
    return {
        shippingFee: Number(values.shipping_fee || 0),
        freeShippingThreshold: Number(values.free_shipping_threshold || 250),
        freeShippingActive: values.free_shipping_active !== 'false',
    }
}

/**
 * Payment-display settings (COD fee, service phone, wallet/InstaPay targets).
 * @returns {Promise<{ codFee: number, customerPhone: string, walletNumber: string, instapayAddress: string, instapayPhone: string }>}
 */
export async function fetchPaymentSettings() {
    const values = await getSettingsByKeys([
        'cod_fee',
        'customer_service_phone',
        'payment_wallet_number',
        'payment_instapay_address',
        'payment_instapay_phone',
    ])
    return {
        codFee: Number(values.cod_fee || 0),
        customerPhone: values.customer_service_phone || '01013857887',
        walletNumber: values.payment_wallet_number || '01013857887',
        instapayAddress: values.payment_instapay_address || '',
        instapayPhone: values.payment_instapay_phone || '',
    }
}

/**
 * @returns {Promise<number>} Flat shipping fee (EGP).
 */
export async function fetchShippingFee() {
    const values = await getSettingsByKeys(['shipping_fee'])
    return Number(values.shipping_fee || 0)
}

/**
 * @returns {Promise<number>} Cash-on-delivery fee (EGP).
 */
export async function fetchCodFee() {
    const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'cod_fee')
        .maybeSingle()

    if (error) {
        throw error
    }

    return Number(data?.value || 0)
}

/**
 * @returns {Promise<string>} Customer-service phone (shares the cached
 * request with the floating WhatsApp button).
 */
export async function fetchCustomerServicePhone() {
    // Shares the request (and its 5-minute cache) with the floating WhatsApp
    // button, which reads the same setting on the same page load.
    const value = await getCustomerServiceWhatsApp()
    return value || '01013857887'
}

/**
 * @returns {Promise<number>} Subtotal (EGP) at or above which shipping is free.
 */
export async function fetchFreeShippingThreshold() {
    const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'free_shipping_threshold')
        .maybeSingle()

    if (error) {
        throw error
    }

    return Number(data?.value || 250)
}

/**
 * @returns {Promise<string>} Wallet number shown at checkout.
 */
export async function fetchWalletNumber() {
    const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'payment_wallet_number')
        .maybeSingle()

    if (error) {
        throw error
    }

    return data?.value || '01013857887'
}

/**
 * @returns {Promise<string>} InstaPay address shown at checkout (may be empty).
 */
export async function fetchInstaPayAddress() {
    const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'payment_instapay_address')
        .maybeSingle()

    if (error) {
        throw error
    }

    return data?.value || ''
}

/**
 * @returns {Promise<string>} InstaPay phone shown at checkout (may be empty).
 */
export async function fetchInstaPayPhone() {
    const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'payment_instapay_phone')
        .maybeSingle()

    if (error) {
        throw error
    }

    return data?.value || ''
}

/**
 * @returns {Promise<boolean>} Whether the free-shipping rule is enabled.
 */
export async function fetchFreeShippingActive() {
    const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'free_shipping_active')
        .maybeSingle()

    if (error) {
        throw error
    }

    return data?.value !== 'false'
}
