import { fetchShippingFee, fetchCodFee } from '../../cart/index.js'
import { productImageUrlFallback } from '../../catalog/index.js'

export async function fetchOrderFinancialSettings() {
  try {
    const [shippingFee, codFee] = await Promise.all([
      fetchShippingFee().catch(() => 50),
      fetchCodFee().catch(() => 15),
    ])
    return { shippingFee, codFee }
  } catch {
    return { shippingFee: 50, codFee: 15 }
  }
}

export function calculateOrderFinancials(order, settings = { shippingFee: 50, codFee: 15 }) {
  if (!order) {
    return {
      subtotal: 0,
      shippingFee: 0,
      codFee: 0,
      discount: 0,
      grandTotal: 0,
      isCashOnDelivery: false,
      items: [],
    }
  }

  const rawItems = order.order_items || order.items || []
  const grandTotal = Number(order.total_amount ?? order.totalRaw ?? order.totalAmount ?? 0)

  const items = rawItems.map((item) => {
    const qty = Number(item.quantity || 1)
    const unitPrice = Number(item.unit_price ?? item.unitPriceRaw ?? item.unitPrice ?? item.price ?? 0)
    return {
      id: item.id || item.product_id || item.productId,
      name: item.product_name || item.name || item.title || 'منتج',
      quantity: qty,
      unitPrice,
      lineTotal: qty * unitPrice,
      imageUrl: item.image_url || item.imageUrl || productImageUrlFallback(),
    }
  })

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
  const diff = grandTotal - subtotal

  const fullAddressStr = String(order.shipping_address || order.address || '')
  const dbShipping = Number(settings.shippingFee || 50)
  const dbCod = Number(settings.codFee || 15)

  const hasExplicitPaymentMethod = Boolean(order.payment_method || order.paymentMethod)
  const explicitIsCash = order.payment_method === 'cash' || order.paymentMethod === 'cash'

  const isCashOnDelivery = hasExplicitPaymentMethod
    ? explicitIsCash
    : fullAddressStr.includes('كاش') ||
      fullAddressStr.includes('cash') ||
      fullAddressStr.includes('عند الاستلام') ||
      Boolean(order.cod_fee || order.resolvedCodFee) ||
      (diff > 0 && Math.abs(diff - (dbShipping + dbCod)) < 0.01)

  let shippingFee = Number(order.shipping_fee ?? order.resolvedShippingFee ?? 0)
  let codFee = Number(order.cod_fee ?? order.resolvedCodFee ?? 0)
  let discount = Number(order.discount_amount ?? 0)

  if (diff > 0 && shippingFee === 0 && codFee === 0) {
    if (Math.abs(diff - (dbShipping + dbCod)) < 0.01) {
      shippingFee = dbShipping
      codFee = dbCod
    } else if (Math.abs(diff - dbShipping) < 0.01) {
      shippingFee = dbShipping
      if (isCashOnDelivery) {
        codFee = dbCod
      }
    } else if (Math.abs(diff - dbCod) < 0.01) {
      codFee = dbCod
    } else {
      if (isCashOnDelivery && diff > dbCod) {
        codFee = dbCod
        shippingFee = diff - dbCod
      } else {
        shippingFee = diff
      }
    }
  } else if (isCashOnDelivery && codFee === 0) {
    codFee = dbCod
  }

  if (diff < 0 && discount === 0) {
    discount = Math.abs(diff)
  }

  const paymentMethodLabel = isCashOnDelivery
    ? 'الدفع عند الاستلام (كاش)'
    : 'محفظة إلكترونية / إنستا باي'

  return {
    subtotal,
    shippingFee,
    codFee,
    discount,
    grandTotal,
    isCashOnDelivery,
    paymentMethodLabel,
    items,
  }
}
