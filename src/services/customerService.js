import { supabase } from '../lib/supabaseClient.js'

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
        address: orders[0]?.shipping_address || '-',
        avatar: customerRow.avatar_initials || initialsFromName(customerRow.full_name),
        avatarClass: avatarClasses[index % avatarClasses.length],
        isNew: new Date(customerRow.created_at).toDateString() === new Date().toDateString(),
        loyaltyTier: customerRow.loyalty_tier || '',
    }
}

export async function customerRows() {
    const { data: customers, error: customersError } = await supabase
        .from('customers')
        .select('*, orders(*)')
        .order('created_at', { ascending: false })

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
