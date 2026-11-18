/**
 * Admin-only customer creation through the `create_admin_user` RPC.
 *
 * @module services/account/customerAdminWrites
 */
import { supabase } from '../../../lib/supabaseClient.js'

export async function createAdminUser(adminForm) {
    const { data, error } = await supabase.rpc('create_admin_user', {
        admin_email: adminForm.email.trim(),
        admin_password: adminForm.password.trim(),
        admin_name: adminForm.name.trim(),
    })

    if (error) {
        throw error
    }

    const { data: customerRow, error: fetchError } = await supabase
        .from('customers')
        .select('*, orders(*)')
        .eq('id', data.id)
        .order('created_at', { foreignTable: 'orders', ascending: false })
        .single()

    if (fetchError) {
        throw fetchError
    }

    return customerRow
}
