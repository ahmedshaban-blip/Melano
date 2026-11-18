import { fetchShippingFee, fetchCodFee } from '../../cart/index.js'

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
