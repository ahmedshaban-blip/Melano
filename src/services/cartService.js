import { supabase } from '../lib/supabaseClient.js'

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
                imageUrl: row.products.image_urls?.[0] || '',
                imageAlt: row.products.title,
            }
            : null,
    }
}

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

export async function addCartItem({ userId, productId, quantity = 1 }) {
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
        const { data, error } = await supabase
            .from('cart')
            .update({ quantity: existing.quantity + quantity })
            .eq('id', existing.id)
            .select('*, products(*)')
            .single()

        if (error) {
            throw error
        }

        return cartItemFromRow(data)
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

export async function removeCartItem(itemId) {
    const { error } = await supabase.from('cart').delete().eq('id', itemId)

    if (error) {
        throw error
    }

    return itemId
}

export async function clearCart(userId) {
    const { error } = await supabase.from('cart').delete().eq('user_id', userId)

    if (error) {
        throw error
    }
}

export async function fetchShippingFee() {
    const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'shipping_fee')
        .maybeSingle()

    if (error) {
        throw error
    }

    return Number(data?.value || 0)
}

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

export async function fetchCustomerServicePhone() {
    const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'customer_service_phone')
        .maybeSingle()

    if (error) {
        throw error
    }

    return data?.value || '01013857887'
}
