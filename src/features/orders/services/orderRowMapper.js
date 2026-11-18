import { formatCurrency } from '../../catalog/index.js'
import { ORDER_STATUS } from '../constants/orderStatus.js'
import { arabicDate, customerAvatarClass } from './orderRowFormat.js'
import { orderItemFromRow } from './orderItemMapper.js'

/**
 * Maps one joined `orders` row (with `customers` + `order_items`) to the
 * admin/customer order view model shared by the tracker, drawer and details
 * modal. Shipping fee is derived as `total - items subtotal`.
 * @param {import('../../../shared/types/database.js').OrderRow | null} orderRow
 * @param {number} [index=0] Row position, used to rotate avatar classes.
 */
export function orderFromRow(orderRow, index = 0) {
    if (!orderRow) {
        return {
            id: 'غير معروف',
            rowId: '',
            client: 'عميل غير معروف',
            avatar: '؟',
            avatarClass: customerAvatarClass(index),
            date: 'تاريخ غير معروف',
            createdAt: null,
            total: formatCurrency(0),
            totalRaw: 0,
            subtotal: formatCurrency(0),
            shippingFee: 'مجاني',
            status: ORDER_STATUS.NEW,
            phone: '',
            address: '',
            items: [],
        }
    }

    const customer = orderRow.customers || {}
    const totalAmount = Number(orderRow.total_amount || 0)
    const orderItems = orderRow.order_items || []

    const itemsSubtotal = orderRow.order_items
        ? orderRow.order_items.reduce((sum, item) => sum + Number(item?.unit_price || 0) * (item?.quantity || 0), 0)
        : totalAmount

    const shippingFeeVal = totalAmount - itemsSubtotal

    return {
        id: orderRow.order_number || 'غير معروف',
        rowId: orderRow.id,
        client: customer.full_name || 'عميل غير معروف',
        avatar: customer.avatar_initials || '؟',
        avatarClass: customerAvatarClass(index),
        date: orderRow.placed_at ? arabicDate(orderRow.placed_at) : 'تاريخ غير معروف',
        // Raw ISO timestamp behind `date`. `date` is already a formatted
        // Arabic string, which cannot be re-parsed, so consumers that need the
        // precise date (e.g. AdminOrderDetailsModal) read this instead and fall
        // back to `date` when the row carried no `placed_at`.
        createdAt: orderRow.placed_at || null,
        total: formatCurrency(totalAmount),
        totalRaw: totalAmount,
        subtotal: formatCurrency(itemsSubtotal),
        shippingFee: shippingFeeVal > 0 ? formatCurrency(shippingFeeVal) : 'مجاني',
        status: orderRow.status || ORDER_STATUS.NEW,
        phone: customer.phone || '',
        address: orderRow.shipping_address || '',
        items: orderItems.map(orderItemFromRow),
        // Authoritative amounts persisted by `place_storefront_order`, passed
        // through under their canonical column names so
        // `calculateOrderFinancials` can tell "recorded by the RPC" from
        // "absent, pre-migration row" with no translation layer to drift. The
        // pre-formatted `subtotal`/`shippingFee` display fields above occupy
        // the camelCase names, so these cannot be aliased onto them. Normalised
        // to `null` so a column the row did not select still reads as legacy.
        payment_method: orderRow.payment_method ?? null,
        subtotal_amount: orderRow.subtotal_amount ?? null,
        shipping_fee: orderRow.shipping_fee ?? null,
        cod_fee: orderRow.cod_fee ?? null,
        discount_amount: orderRow.discount_amount ?? null,
    }
}
