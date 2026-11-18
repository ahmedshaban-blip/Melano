/**
 * Shared customer row mapper.
 *
 * Every read/write selects `orders(*)` and maps through `customerFromRow` so
 * callers always receive the same display shape.
 *
 * @module services/account/customerMapper
 */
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

export function initialsFromName(fullName) {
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
