import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuthSession } from '../../auth/index.js'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { useCart } from '../../cart/index.js'
import { useCheckoutTotals } from '../useCheckoutTotals.js'
import { useShippingAddresses } from '../useShippingAddresses.js'
import { getActiveItems } from '../paymentPageHelpers.js'
import { usePaymentSettings } from '../hooks/usePaymentSettings.js'
import { useQuickBuyProduct } from '../hooks/useQuickBuyProduct.js'
import { usePlaceOrder } from '../hooks/usePlaceOrder.js'
import { PaymentCheckoutView } from '../components/payment/PaymentCheckoutView.jsx'

export default function PaymentPage() {
  useSeo({
    title: 'إتمام عملية الشراء والدفع',
    noindex: true,
  })
  const [searchParams] = useSearchParams()
  const quickBuyId = searchParams.get('quick_buy')

  // CheckoutRoute guarantees a session, so `user` is always present here.
  const { isLoadingSession, user } = useAuthSession()
  const { selectedItems, freeShippingThreshold } = useCart()
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [errorMessage, setErrorMessage] = useState('')

  const settings = usePaymentSettings()
  const { isLoadingProduct, quickBuyProduct } = useQuickBuyProduct(quickBuyId, setErrorMessage)
  const shipping = useShippingAddresses({ user, isLoadingSession })
  const { addressForm, isEditingAddress, addresses } = shipping

  const activeItems = useMemo(
    () => getActiveItems(quickBuyId, quickBuyProduct, selectedItems),
    [quickBuyId, quickBuyProduct, selectedItems],
  )

  const totals = useCheckoutTotals({ activeItems, paymentMethod, codFee: settings.codFee })
  const order = usePlaceOrder({
    user,
    activeItems,
    addresses,
    addressForm,
    isEditingAddress,
    paymentMethod,
    setErrorMessage,
  })

  return (
    <PaymentCheckoutView
      user={user}
      shipping={shipping}
      settings={settings}
      paymentMethod={paymentMethod}
      setPaymentMethod={setPaymentMethod}
      activeItems={activeItems}
      totals={totals}
      order={order}
      errorMessage={errorMessage}
      freeShippingThreshold={freeShippingThreshold}
      isLoadingProduct={isLoadingProduct}
    />
  )
}
