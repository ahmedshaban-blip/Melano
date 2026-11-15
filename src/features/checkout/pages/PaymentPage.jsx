import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuthSession } from '../../auth/index.js'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { useCart } from '../../cart/index.js'
import { updateCustomerShippingDetails } from '../services/shippingAddressService.js'
import { productRow, productCardFromRow } from '../../catalog/index.js'
import { createStorefrontOrder } from '../../orders/index.js'
import { fetchPaymentSettings } from '../../cart/index.js'
import { MelanoLoader } from '../../../shared/ui/MelanoLoader.jsx'
import { useCheckoutTotals } from '../useCheckoutTotals.js'
import { useShippingAddresses, generateAddressId } from '../useShippingAddresses.js'
import { getOrderErrorMessage } from '../orderErrorMessages.js'
import ShippingForm from '../ShippingForm.jsx'
import PaymentErrorMessage from '../components/payment/PaymentErrorMessage.jsx'
import PaymentMethodPanel from '../components/payment/PaymentMethodPanel.jsx'
import PaymentSidebar from '../components/payment/PaymentSidebar.jsx'
import PaymentSuccessDialog from '../components/payment/PaymentSuccessDialog.jsx'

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
  const [isConfirming, setIsConfirming] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(false)

  const [codFee, setCodFee] = useState(0)
  const [customerPhone, setCustomerPhone] = useState('01013857887')
  const [walletNumber, setWalletNumber] = useState('01013857887')
  const [instapayAddress, setInstapayAddress] = useState('')
  const [instapayPhone, setInstapayPhone] = useState('')

  useEffect(() => {
    fetchPaymentSettings()
      .then(({ codFee, customerPhone: phone, walletNumber: num, instapayAddress: address, instapayPhone: instaPhone }) => {
        setCodFee(codFee)
        setCustomerPhone(phone)
        setWalletNumber(num)
        setInstapayAddress(address)
        setInstapayPhone(instaPhone)
      })
      .catch((err) => console.error('Failed to load payment settings:', err))
  }, [])

  const [isLoadingProduct, setIsLoadingProduct] = useState(!!quickBuyId)
  const [quickBuyProduct, setQuickBuyProduct] = useState(null)

  const shipping = useShippingAddresses({ user, isLoadingSession })
  const { addressForm, isEditingAddress, addresses } = shipping
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (quickBuyId) {
      productRow(quickBuyId)
        .then((data) => {
          if (data) {
            setQuickBuyProduct(productCardFromRow(data))
          }
        })
        .catch((err) => {
          console.error('Failed to load product for quick buy:', err)
          setErrorMessage('تعذر تحميل بيانات المنتج المحدد.')
        })
        .finally(() => {
          setIsLoadingProduct(false)
        })
    }
  }, [quickBuyId])

  const activeItems = useMemo(() => {
    if (quickBuyId) {
      if (quickBuyProduct) {
        return [
          {
            id: `quick-buy-${quickBuyProduct.id}`,
            product: quickBuyProduct,
            quantity: 1,
            detail: 'شراء سريع',
          },
        ]
      }
      return []
    }
    return selectedItems
  }, [quickBuyId, quickBuyProduct, selectedItems])

  const { subtotal, shippingFee, total } = useCheckoutTotals({ activeItems, paymentMethod, codFee })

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

      let updatedAddresses = [...addresses]
      const formAddressClean = addressForm.address.trim()
      const matchedIndex = updatedAddresses.findIndex(addr =>
        addr.recipient === addressForm.name.trim() &&
        addr.phone === addressForm.phone.trim() &&
        (`${addr.street}, ${addr.city}` === formAddressClean || addr.street === formAddressClean)
      )

      if (matchedIndex === -1) {
        const newAddress = {
          id: generateAddressId(),
          title: `عنوان شحن - ${new Date().toLocaleDateString('ar-EG')}`,
          recipient: addressForm.name.trim(),
          street: addressForm.address.trim(),
          city: '',
          phone: addressForm.phone.trim(),
          isDefault: updatedAddresses.length === 0
        }
        updatedAddresses.push(newAddress)
      }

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

  return (
    <div className="payment-page" dir="rtl">
      <main className="payment-main app-container">
        <header className="payment-hero">
          <h1>إتمام الدفع</h1>
          <p>أكمل عملية الشراء باستخدام طرق الدفع الآمنة لدينا.</p>
          <ol className="payment-steps" aria-label="خطوات إتمام الطلب">
            <li className="payment-step payment-step--done">
              <span className="payment-step__mark material-symbols-outlined" aria-hidden="true">check</span>
              <span className="payment-step__label">السلة</span>
            </li>
            <li className="payment-step payment-step--current" aria-current="step">
              <span className="payment-step__mark">2</span>
              <span className="payment-step__label">العنوان والدفع</span>
            </li>
            <li className="payment-step">
              <span className="payment-step__mark">3</span>
              <span className="payment-step__label">التأكيد</span>
            </li>
          </ol>
        </header>

        <PaymentErrorMessage>{errorMessage || shipping.errorMessage}</PaymentErrorMessage>

        {isLoadingProduct ? (
          <MelanoLoader message="جاري تحميل تفاصيل المنتج..." minHeight="30vh" />
        ) : (
          <div className="payment-layout">
            <div className="payment-content">
              <ShippingForm user={user} {...shipping} />
              <PaymentMethodPanel
                customerPhone={customerPhone}
                instapayAddress={instapayAddress}
                instapayPhone={instapayPhone}
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                walletNumber={walletNumber}
              />
            </div>

            <PaymentSidebar
              activeItems={activeItems}
              codFee={codFee}
              freeShippingThreshold={freeShippingThreshold}
              isConfirming={isConfirming}
              onConfirm={handleSubmit}
              paymentMethod={paymentMethod}
              shippingFee={shippingFee}
              subtotal={subtotal}
              total={total}
            />
          </div>
        )}
      </main>

      {isConfirmed ? (
        <PaymentSuccessDialog
          confirmedOrderNumber={confirmedOrderNumber}
          customerPhone={customerPhone}
          onClose={() => setIsConfirmed(false)}
          paymentMethod={paymentMethod}
        />
      ) : null}
    </div>
  )
}