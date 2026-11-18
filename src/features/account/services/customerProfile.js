/**
 * Fetches the authenticated user's customer profile, creating the row on first
 * login. The nested `order_items` are image-resolved for the order modals.
 *
 * @module services/account/customerProfile
 */
import { supabase } from '../../../lib/supabaseClient.js'
import { withResolvedProductImages } from '../../orders/services/orderService.js'

export async function getOrCreateCustomerProfile(user) {
    const { data: customer, error: fetchError } = await supabase
        .from('customers')
        .select('*, orders(*, order_items(*))')
        .eq('id', user.id)
        .order('created_at', { foreignTable: 'orders', ascending: false })
        .maybeSingle()

    if (fetchError) {
        throw fetchError
    }

    if (customer) {
        // The tracker/details modals read `image_url` off each line item, and
        // the orders nested here never carried one, so resolve it now.
        return { ...customer, orders: await withResolvedProductImages(customer.orders || []) }
    }

    // Create a new customer profile row
    const { data: newCustomer, error: insertError } = await supabase
        .from('customers')
        .insert({
            id: user.id,
            full_name: user.user_metadata?.full_name || user.email.split('@')[0],
            email: user.email,
            phone: user.phone || '',
            avatar_initials: (user.user_metadata?.full_name || user.email)[0].toUpperCase(),
            loyalty_tier: 'نشط'
        })
        .select('*, orders(*, order_items(*))')
        .order('created_at', { foreignTable: 'orders', ascending: false })
        .single()

    if (insertError) {
        throw insertError
    }

    return newCustomer
}
