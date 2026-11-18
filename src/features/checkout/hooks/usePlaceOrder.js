import { useState } from 'react'
import { createStorefrontOrder } from '../../orders/index.js'
import { updateCustomerShippingDetails } from '../services/shippingAddressService.js'
import { addressesWithOrderAddress } from '../checkoutOrderAddressUtils.js'
import { getOrderErrorMessage } from '../orderErrorMessages.js'

export function usePlaceOrder({
  user,
  activeItems,
  addresses,
  addressForm,
  isEditingAddress,
  paymentMethod,
  setErrorMessage,
}) {
  const [isConfirming, setIsConfirming] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState('')

  const handleSubmit = async (event) => {
    // Invoked from a plain button click now that the layout is not a <form>
    // (a nested <form> for the address modal is invalid HTML); guard the call
    // so it still works if a real submit event ever reaches it.
    event?.preventDefault?.()
    setErrorMessage('')

    if (isEditingAddress) {
      setErrorMessage('يرجى تأكيد عنوان الشحن أولاً بالضغط على زر "تأكيد العنوان".')
      return
    }

    if (!addressForm.name.trim() || !addressForm.phone.trim() || !addressForm.address.trim()) {
      setErrorMessage('يرجى إدخال وتأكيد كافة بيانات العنوان أولاً.')
      return
    }

    setIsConfirming(true)

    try {
      const orderData = await createStorefrontOrder({
        customerId: user.id,
        shippingAddress: `${addressForm.name} | ${addressForm.phone} | ${addressForm.address} | طريقة الدفع: ${paymentMethod === 'cash' ? 'كاش (الدفع عند الاستلام)' : 'إلكتروني'}`,
        items: activeItems.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
        paymentMethod: paymentMethod === 'cash' ? 'cash' : 'wallet',
      })

      const updatedAddresses = addressesWithOrderAddress(addresses, addressForm)

      await updateCustomerShippingDetails(user.id, addressForm.name.trim(), addressForm.phone.trim(), updatedAddresses)

      setConfirmedOrderNumber(orderData.order_number)
      setIsConfirmed(true)
    } catch (err) {
      console.error(err)
      setErrorMessage(getOrderErrorMessage(err))
    } finally {
      setIsConfirming(false)
    }
  }

  return { isConfirming, isConfirmed, confirmedOrderNumber, setIsConfirmed, handleSubmit }
}
