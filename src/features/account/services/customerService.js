import { supabase } from '../../../lib/supabaseClient.js'
import { withResolvedProductImages } from '../../orders/services/orderService.js'

const avatarClasses = [
    'bg-secondary-fixed text-on-secondary-fixed',
    'bg-primary-fixed-dim text-on-primary-fixed',
    'bg-surface-dim text-on-surface',
]

function arabicDate(dateValue) {
    return new Intl.DateTimeFormat('ar-EG', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(dateValue))
}

function initialsFromName(fullName) {
    return fullName
        .split(' ')
        .map((namePart) => namePart[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase() || 'C'
}

function ordersTotal(orders) {
    return orders.reduce((sum, order) => sum + Number(order.total_amount), 0)
}

export function customerFromRow(customerRow, index = 0) {
    const orders = customerRow.orders || []

    return {
        id: customerRow.id,
        name: customerRow.full_name,
        email: customerRow.email || '',
        joined: arabicDate(customerRow.created_at),
        orders: orders.length,
        spentRaw: ordersTotal(orders),
        status: orders.length > 0 ? 'نشط' : 'غير نشط',
        phone: customerRow.phone || '-',
        address: customerRow.address || orders[0]?.shipping_address || '-',
        avatar: customerRow.avatar_initials || initialsFromName(customerRow.full_name),
        avatarClass: avatarClasses[index % avatarClasses.length],
        isNew: new Date(customerRow.created_at).toDateString() === new Date().toDateString(),
        loyaltyTier: customerRow.loyalty_tier || '',
    }
}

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
