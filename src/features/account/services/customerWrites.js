/**
 * Writes for customer rows (create / update / delete).
 *
 * @module services/account/customerWrites
 */
import { supabase } from '../../../lib/supabaseClient.js'
import { initialsFromName } from './customerMapper.js'

export async function createCustomer(customerForm) {
    const { data: createdCustomer, error: createError } = await supabase
        .from('customers')
        .insert({
            full_name: customerForm.name.trim(),
            email: customerForm.email.trim(),
            phone: customerForm.phone.trim(),
            avatar_initials: initialsFromName(customerForm.name),
            loyalty_tier: customerForm.status === 'نشط' ? 'نشط' : 'غير نشط',
        })
        .select('*, orders(*)')
        .order('created_at', { foreignTable: 'orders', ascending: false })
        .single()

    if (createError) {
        throw createError
    }

    return createdCustomer
}

export async function deleteCustomer(customerId) {
    const { error: deleteError } = await supabase
        .from('customers')
        .delete()
        .eq('id', customerId)

    if (deleteError) {
        throw deleteError
    }
}

export async function updateCustomerProfile(customerId, profileForm) {
    const updatePayload = {
        full_name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
    }

    if (profileForm.address !== undefined) {
        updatePayload.address = profileForm.address.trim()
    }

    const { data, error } = await supabase
        .from('customers')
        .update(updatePayload)
        .eq('id', customerId)
        .select('*, orders(*, order_items(*))')
        .order('created_at', { foreignTable: 'orders', ascending: false })
        .single()

    if (error) {
        throw error
    }

    return data
}
