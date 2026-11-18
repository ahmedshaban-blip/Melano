/**
 * Builds the clipboard payload for the drawer's "copy details" action.
 * Unpacks the legacy `name|phone|address` string when present, otherwise uses
 * the split-out phone/address fields.
 */
export function buildOrderCopyText(selectedOrder, { parts, hasParts }) {
  const displayPhone = hasParts ? parts[1] : (selectedOrder.phone || 'غير مسجل')
  const displayAddress = hasParts ? parts[2] : selectedOrder.address

  const itemsText = selectedOrder.items
    .map((item) => `- ${item.name} (العدد: ${item.quantity})`)
    .join('\n')

  return `طلب رقم: #${selectedOrder.id}
العميل: ${selectedOrder.client}
الهاتف: ${displayPhone}
العنوان: ${displayAddress}
المنتجات:
${itemsText}
المجموع الفرعي: ${selectedOrder.subtotal}
الشحن: ${selectedOrder.shippingFee}
الإجمالي: ${selectedOrder.total}`
}
