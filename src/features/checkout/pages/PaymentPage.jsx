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
    event.preventDefault()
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
      const itemsPayload = activeItems.map((item) => ({
        productId: item.product.id,
        name: item.product.title,
        quantity: item.quantity,
        unitPrice: item.product.price,
        imageUrl: item.product.imageUrl || '',
      }))

      const orderData = await createStorefrontOrder({
        customerId: user?.id || null,
        shippingAddress: `${addressForm.name} | ${addressForm.phone} | ${addressForm.address} | طريقة الدفع: ${paymentMethod === 'cash' ? 'كاش (الدفع عند الاستلام)' : 'إلكتروني'}`,
        totalAmount: total,
        currency: 'EGP',
        items: itemsPayload,
        paymentMethod: paymentMethod === 'cash' ? 'cash' : 'wallet',
      })

      if (user) {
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
      } else {
        localStorage.setItem('melano_guest_address', JSON.stringify(addressForm))
      }

      setConfirmedOrderNumber(orderData.order_number)
      setIsConfirmed(true)
    } catch (err) {
      console.error(err)
      setErrorMessage(err.message || 'تعذر إتمام الطلب، يرجى المحاولة مرة أخرى.')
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
        </header>

        <PaymentErrorMessage>{errorMessage || shipping.errorMessage}</PaymentErrorMessage>

        {isLoadingProduct ? (
          <MelanoLoader message="جاري تحميل تفاصيل المنتج..." minHeight="30vh" />
        ) : (
          <form className="payment-layout" onSubmit={handleSubmit}>
            <div className="payment-content">
              <PaymentMethodPanel
                customerPhone={customerPhone}
                instapayAddress={instapayAddress}
                instapayPhone={instapayPhone}
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                walletNumber={walletNumber}
              />
              <ShippingForm user={user} {...shipping} />
            </div>

            <PaymentSidebar
              activeItems={activeItems}
              codFee={codFee}
              freeShippingThreshold={freeShippingThreshold}
              isConfirming={isConfirming}
              paymentMethod={paymentMethod}
              shippingFee={shippingFee}
              subtotal={subtotal}
              total={total}
            />
          </form>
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
