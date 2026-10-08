import { supabase } from '../../../../lib/supabaseClient.js'

export async function dashboardTables({ ordersPage, ordersPageSize } = {}) {
    const paginateOrders = Number.isInteger(ordersPage) && Number.isInteger(ordersPageSize) && ordersPageSize > 0
    const ordersFrom = paginateOrders ? ordersPage * ordersPageSize : 0
    const ordersTo = paginateOrders ? ordersFrom + ordersPageSize - 1 : 0
    let ordersQuery = supabase.from('orders').select('*, customers(*)', { count: 'exact' }).order('created_at', { ascending: false })
    if (paginateOrders) {
        ordersQuery = ordersQuery.range(ordersFrom, ordersTo)
    }
    const [productsResponse, customersResponse, ordersResponse, orderItemsResponse] = await Promise.all([
        supabase.from('products').select('*', { count: 'exact' }).order('created_at', { ascending: false }),
        supabase.from('customers').select('*', { count: 'exact' }).order('created_at', { ascending: false }),
        ordersQuery,
        supabase.from('order_items').select('*'),
    ])

    const tableError = productsResponse.error || customersResponse.error || ordersResponse.error || orderItemsResponse.error

    if (tableError) {
        throw tableError
    }

    return {
        products: productsResponse.data,
        customers: customersResponse.data,
        orders: ordersResponse.data,
        orderItems: orderItemsResponse.data,
        counts: {
            products: productsResponse.count ?? (productsResponse.data || []).length,
            customers: customersResponse.count ?? (customersResponse.data || []).length,
            orders: ordersResponse.count ?? (ordersResponse.data || []).length,
        },
    }
}

export async function dashboardOrdersPage({ page = 0, pageSize = 20 } = {}) {
    const from = page * pageSize
    const to = from + pageSize - 1
    const { data, error, count } = await supabase
        .from('orders')
        .select('*, customers(*)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, to)
    if (error) throw error
    const totalCount = count ?? (data || []).length
    return {
        orders: data || [],
        totalCount,
        hasMore: from + (data || []).length < totalCount,
    }
}

export function fetchDashboardSettings(keys) {
    return supabase.from('settings').select('key, value').in('key', keys)
}

export function upsertDashboardSetting(key, value) {
    return supabase.from('settings').upsert({ key, value })
}

export function updateDashboardStock(productId, quantity) {
    return supabase.from('products')
        .update({ quantity, updated_at: new Date().toISOString() })
        .eq('id', productId)
}

export function fetchActivityOrder(orderId) {
    return supabase.from('orders')
        .select('*, customers(*), order_items(*)')
        .eq('id', orderId)
        .single()
}