/**
 * Reads for customer rows with joined orders.
 *
 * @module services/account/customerQueries
 */
import { supabase } from '../../../lib/supabaseClient.js'

export async function fetchCustomerById(customerId) {
    if (!customerId) return null
    const { data: customer, error } = await supabase
        .from('customers')
        .select('*')
        .eq('id', customerId)
        .maybeSingle()

    if (error) {
        throw error
    }

    return customer
}

export async function customerRows({ page, pageSize } = {}) {
    if (Number.isInteger(page) && Number.isInteger(pageSize) && pageSize > 0) {
        const from = page * pageSize
        const to = from + pageSize - 1
        const { data: customers, error: customersError, count } = await supabase
            .from('customers')
            .select('*, orders(*)', { count: 'exact' })
            .order('created_at', { ascending: false })
            .order('created_at', { foreignTable: 'orders', ascending: false })
            .range(from, to)

        if (customersError) {
            throw customersError
        }

        const totalCount = count ?? (customers || []).length
        return {
            rows: customers || [],
            totalCount,
            hasMore: from + (customers || []).length < totalCount,
        }
    }

    const { data: customers, error: customersError } = await supabase
        .from('customers')
        .select('*, orders(*)')
        .order('created_at', { ascending: false })
        .order('created_at', { foreignTable: 'orders', ascending: false })

    if (customersError) {
        throw customersError
    }

    return customers
}
